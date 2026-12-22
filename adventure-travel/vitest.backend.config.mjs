import { defineConfig } from "vitest/config";

// The booking and payment flow from start to finish on a private copy of the backend (needs Docker).
// Scenario numbers are the ones in specs/001-persistent-backend/quickstart.md.
export default defineConfig({
  test: { environment: "node", include: ["e2e/backend/**/*.test.mjs"], testTimeout: 30_000, hookTimeout: 120_000 },
});
