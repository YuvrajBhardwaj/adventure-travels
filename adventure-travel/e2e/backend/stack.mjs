// A private copy of the backend for tests: Postgres, Supabase Auth and PostgREST in Docker, every
// supabase-*.sql file applied, a mail catcher, a pretend Razorpay, and the real api/*.js functions.
// Nothing here reads .env.local or can reach the live database, Razorpay or a real inbox.
import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const PORTS = { db: 54432, auth: 54499, rest: 54430, gateway: 54421, smtp: 54425, api: Number(process.env.BACKEND_API_PORT) || 54410 };
const JWT_SECRET = "local-test-secret-that-is-at-least-32-characters";
export const RAZORPAY_SECRET = "local_key_secret";
export const WEBHOOK_SECRET = "local_webhook_secret";
export const CRON_SECRET = "local_cron_secret";

const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
const jwt = (role) => {
  const body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, iss: "local", exp: 4102444800 })}`;
  return `${body}.${createHmac("sha256", JWT_SECRET).update(body).digest("base64url")}`;
};
export const ANON_KEY = jwt("anon");
export const SUPABASE_URL = `http://localhost:${PORTS.gateway}`;
export const API_URL = `http://localhost:${PORTS.api}`;

const docker = (...args) => execFileSync("docker", args, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
const NAMES = ["hac-test-db", "hac-test-auth", "hac-test-rest"];
const removeContainers = () => {
  try {
    docker("rm", "-f", ...NAMES);
  } catch {
    /* none running */
  }
};

/** Runs SQL as the database owner (what the Supabase SQL editor does). Returns the output lines. */
export function sql(text) {
  return execFileSync("docker", ["exec", "-i", NAMES[0], "psql", "-U", "postgres", "-qAt", "-v", "ON_ERROR_STOP=1"], {
    input: text,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  }).trim();
}

async function until(what, check) {
  for (let i = 0; i < 120; i++) {
    try {
      if (await check()) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`${what} didn't start`);
}

/** Every email sent, and a switch that makes the mailbox refuse them. */
export const mail = { sent: [], broken: false };

function startSmtp() {
  const server = net.createServer((socket) => {
    let data = null;
    let to = [];
    let buffer = "";
    const say = (line) => socket.write(`${line}\r\n`);
    socket.on("error", () => {});
    say("220 local");
    socket.on("data", (chunk) => {
      buffer += chunk;
      let end;
      while ((end = buffer.indexOf("\r\n")) >= 0) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (data !== null) {
          if (line !== ".") data += `${line}\n`;
          else {
            mail.sent.push({ to: to.join(","), subject: /^Subject: (.*(?:\n[ \t].*)*)/m.exec(data)?.[1] ?? "", raw: data });
            data = null;
            to = [];
            say("250 ok");
          }
        } else if (/^EHLO|^HELO/i.test(line)) socket.write("250-local\r\n250 AUTH PLAIN\r\n");
        else if (/^AUTH/i.test(line)) say(mail.broken ? "535 wrong password" : "235 ok");
        else if (/^RCPT TO:<(.*?)>/i.test(line)) {
          to.push(/^RCPT TO:<(.*?)>/i.exec(line)[1]);
          say("250 ok");
        } else if (/^DATA/i.test(line)) {
          data = "";
          say("354 go");
        } else if (/^QUIT/i.test(line)) {
          say("221 bye");
          socket.end();
        } else say("250 ok");
      }
    });
  });
  return new Promise((r) => server.listen(PORTS.smtp, () => r(server)));
}

/** One Supabase-like address in front of Auth and PostgREST, open to the browser. */
function startGateway() {
  const server = http.createServer((req, res) => {
    const cors = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS,HEAD",
    };
    if (req.method === "OPTIONS") return void res.writeHead(204, cors).end();
    const auth = req.url.startsWith("/auth/v1");
    if (!auth && !req.url.startsWith("/rest/v1")) return void res.writeHead(404, cors).end();
    const upstream = http.request(
      { port: auth ? PORTS.auth : PORTS.rest, path: req.url.slice(8) || "/", method: req.method, headers: req.headers },
      (up) => {
        const headers = Object.fromEntries(Object.entries(up.headers).filter(([k]) => !k.startsWith("access-control-")));
        res.writeHead(up.statusCode, { ...headers, ...cors });
        up.pipe(res);
      }
    );
    upstream.on("error", () => res.writeHead(502, cors).end());
    req.pipe(upstream);
  });
  return new Promise((r) => server.listen(PORTS.gateway, () => r(server)));
}

let servers = [];
/** The pretend Razorpay: `pay(orderId, status)` and `state.down`. */
export let razorpay;

export async function start() {
  removeContainers();
  docker("run", "-d", "--name", NAMES[0], "--network", "host", "-e", "POSTGRES_PASSWORD=local", "--tmpfs", "/var/lib/postgresql/data", "postgres:16-alpine", "-p", String(PORTS.db));
  // Answers on TCP only once the first-run setup has finished.
  await until("Postgres", () => docker("exec", NAMES[0], "pg_isready", "-h", "127.0.0.1", "-p", String(PORTS.db)));
  docker("exec", NAMES[0], "sh", "-c", `ln -sf /var/run/postgresql/.s.PGSQL.${PORTS.db} /var/run/postgresql/.s.PGSQL.5432`);
  // What a new Supabase project already has before our files run.
  sql(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create role authenticator login noinherit password 'local'; grant anon, authenticated, service_role to authenticator;
    create role supabase_auth_admin login createrole password 'local'; alter role supabase_auth_admin set search_path = auth;
    create schema auth authorization supabase_auth_admin; grant usage on schema auth to anon, authenticated, service_role;
    grant create on database postgres to supabase_auth_admin;
    create publication supabase_realtime;
  `);
  servers = [await startSmtp(), await startGateway()];

  const authEnv = {
    GOTRUE_API_HOST: "0.0.0.0",
    PORT: PORTS.auth,
    API_EXTERNAL_URL: SUPABASE_URL,
    GOTRUE_SITE_URL: "http://localhost:3100",
    GOTRUE_DB_DRIVER: "postgres",
    GOTRUE_DB_DATABASE_URL: `postgres://supabase_auth_admin:local@localhost:${PORTS.db}/postgres`,
    GOTRUE_JWT_SECRET: JWT_SECRET,
    GOTRUE_JWT_AUD: "authenticated",
    GOTRUE_JWT_ADMIN_ROLES: "service_role",
    GOTRUE_JWT_DEFAULT_GROUP_NAME: "authenticated",
    GOTRUE_EXTERNAL_EMAIL_ENABLED: "true",
    GOTRUE_MAILER_AUTOCONFIRM: "false",
    GOTRUE_SMTP_HOST: "localhost",
    GOTRUE_SMTP_PORT: PORTS.smtp,
    GOTRUE_SMTP_USER: "local",
    GOTRUE_SMTP_PASS: "local",
    GOTRUE_SMTP_ADMIN_EMAIL: "auth@example.com",
    GOTRUE_RATE_LIMIT_EMAIL_SENT: "1000",
    GOTRUE_SMTP_MAX_FREQUENCY: "1s",
  };
  docker("run", "-d", "--name", NAMES[1], "--network", "host", ...Object.entries(authEnv).flatMap(([k, v]) => ["-e", `${k}=${v}`]), "supabase/gotrue:v2.170.0");
  await until("Supabase Auth", async () => (await fetch(`http://localhost:${PORTS.auth}/health`)).ok);

  // The same files, in the same order, as the real setup script.
  const setup = readFileSync(join(root, "scripts/setup-backend.mjs"), "utf8");
  const files = [.../const SQL_FILES = \[([^\]]+)\]/.exec(setup)[1].matchAll(/"([^"]+\.sql)"/g)].map((m) => m[1]);
  for (const file of files) sql(readFileSync(join(root, file), "utf8"));
  sql("grant usage on schema public to anon, authenticated, service_role;");

  docker("run", "-d", "--name", NAMES[2], "--network", "host",
    "-e", `PGRST_DB_URI=postgres://authenticator:local@localhost:${PORTS.db}/postgres`,
    "-e", "PGRST_DB_SCHEMAS=public", "-e", "PGRST_DB_ANON_ROLE=anon", "-e", `PGRST_JWT_SECRET=${JWT_SECRET}`,
    "-e", `PGRST_SERVER_PORT=${PORTS.rest}`, "postgrest/postgrest:v12.2.3");
  await until("PostgREST", async () => (await fetch(`http://localhost:${PORTS.rest}/trek_bookings?limit=1`)).ok);

  Object.assign(process.env, {
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: jwt("service_role"),
    RAZORPAY_KEY_ID: "rzp_test_local",
    RAZORPAY_KEY_SECRET: RAZORPAY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
    CRON_SECRET,
    SMTP_HOST: "localhost",
    SMTP_PORT: String(PORTS.smtp),
    SMTP_USER: "local@example.com",
    SMTP_PASS: "local",
    BOOKING_TO_EMAIL: "business@example.com",
    // dev-api.mjs loads .env.local, but never over a variable that is already set.
    NEXT_PUBLIC_SUPABASE_URL: SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: ANON_KEY,
    PORT: String(PORTS.api),
  });
  razorpay = require("./fake-razorpay.cjs");
  await import("../../scripts/dev-api.mjs");
  await until("The API", async () => (await fetch(`${API_URL}/api/geo`)).status < 500);
}

export function stop() {
  for (const s of servers) s.close();
  removeContainers();
}
