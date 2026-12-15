import { createAuthClient } from "@neon/neon-js/auth";
import { BetterAuthReactAdapter } from "@neon/neon-js/auth/react/adapters";

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;

if (!authUrl) {
  throw new Error("VITE_NEON_AUTH_URL is required to initialize Neon Auth.");
}

export const neon = {
  auth: createAuthClient(authUrl, {
    adapter: BetterAuthReactAdapter(),
  }),
};
