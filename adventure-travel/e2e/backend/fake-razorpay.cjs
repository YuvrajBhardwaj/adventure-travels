/* eslint-disable @typescript-eslint/no-require-imports -- replaces a CommonJS package, so it must be one */
// Stands in for the `razorpay` package in the backend tests: same calls, same statuses and error
// shape, in memory. No request ever leaves the machine and no money moves.
const Module = require("node:module");
const crypto = require("node:crypto");

const state = { orders: new Map(), payments: new Map(), down: false, seq: 0 };
const id = (prefix) => `${prefix}_${(++state.seq).toString(36).padStart(4, "0")}${crypto.randomBytes(4).toString("hex")}`;
const badRequest = (description) =>
  Object.assign(new Error(description), { statusCode: 400, error: { code: "BAD_REQUEST_ERROR", description } });
const reach = () => {
  if (state.down) throw Object.assign(new Error("Razorpay is down"), { statusCode: 502 });
};
const need = (map, key) => {
  reach();
  if (!map.has(key)) throw badRequest("The id provided does not exist");
  return map.get(key);
};

class Razorpay {
  orders = {
    create: async (o) => {
      reach();
      const order = { ...o, id: id("order"), status: "created" };
      state.orders.set(order.id, order);
      return order;
    },
    fetchPayments: async (orderId) => {
      need(state.orders, orderId);
      return { items: [...state.payments.values()].filter((p) => p.order_id === orderId).map((p) => ({ ...p })) };
    },
  };
  payments = {
    fetch: async (paymentId) => ({ ...need(state.payments, paymentId) }),
    capture: async (paymentId, amount) => {
      const p = need(state.payments, paymentId);
      if (p.status !== "authorized") throw badRequest("This payment has already been captured");
      if (p.amount !== amount) throw badRequest("Capture amount must be equal to the amount authorized");
      p.status = "captured";
      return { ...p };
    },
  };
}

/** The customer pays (or fails to pay) an order in the Razorpay window. */
function pay(orderId, status = "captured") {
  const order = need(state.orders, orderId);
  const p = { id: id("pay"), order_id: orderId, amount: order.amount, currency: "INR", status, method: "upi" };
  state.payments.set(p.id, p);
  return p;
}

const load = Module._load;
Module._load = function (request, ...rest) {
  return request === "razorpay" ? Razorpay : load.call(this, request, ...rest);
};

module.exports = { state, pay };
