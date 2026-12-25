import mdx from "@mdx-js/rollup"
import rehypeShiki from "@shikijs/rehype"
import solid from "@solidjs/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import vike from "vike/plugin"
import { defineConfig } from "vite"
import theme from "./highlighter-theme.json"

export default defineConfig({
  plugins: [
    vike(),
    {
      // Leaves the JSX in, so Solid compiles it like any other component.
      ...mdx({
        jsx: true,
        elementAttributeNameCase: "html",
        stylePropertyNameCase: "css",
        providerImportSource: "@/components/markdown.context",
        rehypePlugins: [[rehypeShiki, { theme }]],
      }),
      enforce: "pre",
    },
    solid({ ssr: true, extensions: [".mdx", ".md"] }),
    tailwindcss(),
  ],
  // An alias rather than `tsconfigPaths`, which doesn't cover imports made by .mdx files.
  resolve: { alias: { "@": import.meta.dirname } },
  server: { port: 3000 },
  build: { target: "esnext" },
})
