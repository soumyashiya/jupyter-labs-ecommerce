/**
 * Compile-time constants injected by `define` in vite.config.ts.
 *
 * Vite replaces these textually before TypeScript ever sees a value, so they
 * have to be declared somewhere for `tsc -b` to accept the reference. They are
 * not on `import.meta.env`: that object only carries `VITE_`-prefixed keys from
 * .env, and this one is computed at build time rather than configured.
 */

/** ISO-8601 UTC timestamp of the build. Printed by pages/NotFound.tsx. */
declare const __BUILD_TIME__: string
