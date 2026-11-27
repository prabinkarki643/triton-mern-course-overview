import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is deliberately OFF.
  //
  // With it on, reading `cookies()` outside a <Suspense> boundary is a BUILD
  // ERROR -- and that is exactly what our route-group guards do:
  //
  //   const token = (await cookies()).get("token")?.value;
  //   if (!token) redirect("/login");
  //
  // Turning it on would force `use cache: private`, per-route
  // `export const instant = false`, and Suspense-wrapped session reads: a
  // completely different auth shape from project lesson 04 and from
  // cargo-truck-project, which leaves this off.
  //
  // `partialPrefetching` is intentionally absent too. It only means anything
  // when Cache Components is enabled, and Next only warns about leaving it
  // unset in that case.
  cacheComponents: false,

  // Tailwind v4 through Turbopack. This replaces postcss.config.mjs, so do
  // NOT add one -- the CSS is compiled by this rule.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
