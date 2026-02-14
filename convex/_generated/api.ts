/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Stub for Convex generated API.
 * Run `npx convex dev` to generate real types from your schema.
 */
export const api: any = new Proxy(
  {},
  {
    get: (_target, prop) =>
      new Proxy(
        {},
        {
          get: (_t, method) => `${String(prop)}.${String(method)}`,
        }
      ),
  }
);

export const internal: any = new Proxy(
  {},
  {
    get: (_target, prop) =>
      new Proxy(
        {},
        {
          get: (_t, method) => `${String(prop)}.${String(method)}`,
        }
      ),
  }
);
