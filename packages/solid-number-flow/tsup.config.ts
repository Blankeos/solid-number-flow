import { defineConfig, type Options } from "tsup"
import solid from "unplugin-solid/esbuild"

const shared: Options = {
  entry: ["src/index.tsx"],
  format: "esm",
  target: "esnext",
  platform: "browser",
}

export default defineConfig([
  // Compiled for the DOM.
  { ...shared, clean: true, dts: true, esbuildPlugins: [solid() as any] },
  // JSX kept, for the `solid` export condition: the app compiles it for the DOM or for SSR.
  {
    ...shared,
    outExtension: () => ({ js: ".jsx" }),
    esbuildOptions(options) {
      options.jsx = "preserve"
    },
  },
])
