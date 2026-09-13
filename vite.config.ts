// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    environments: {
      client: {
        build: {
          rollupOptions: {
            output: {
              // Without grouping, the shared runtime is emitted as ~20 tiny chunks and
              // every one of them becomes a <link rel="modulepreload"> on the first
              // paint. Collapsing vendor code into two stable chunks (and merging the
              // remaining micro-chunks) keeps the same code in the graph with far
              // fewer requests. Client only — SSR output is untouched.
              advancedChunks: {
                minSize: 20_000,
                groups: [
                  {
                    name: "framework",
                    test: /node_modules[\\/](react|react-dom|scheduler|use-sync-external-store|@tanstack)[\\/]/,
                    priority: 20,
                  },
                  {
                    name: "vendor",
                    test: /node_modules[\\/]/,
                    priority: 10,
                  },
                ],
              },
            },
          },
        },
      },
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    router: {
      // Route components are split by default, but loaders otherwise remain in the
      // client entry graph. With many content/admin routes that makes Vite emit a
      // modulepreload for every loader and its imports on every page. Isolating
      // loaders keeps SSR intact while the browser only fetches the matched route.
      codeSplittingOptions: {
        defaultBehavior: [
          ["loader"],
          ["component"],
          ["pendingComponent"],
          ["errorComponent"],
          ["notFoundComponent"],
        ],
      },
    },
  },
});

