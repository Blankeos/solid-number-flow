import solid from "@solidjs/vite-plugin"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [solid({ refresh: false })],
        test: {
          name: "client",
          environment: "jsdom",
          include: ["test/*.test.{ts,tsx}"],
          exclude: ["test/server.test.{ts,tsx}"],
          // Without this Node loads them, and `esm-env` says we're not in a browser.
          server: { deps: { inline: ["number-flow", "esm-env"] } },
        },
      },
      {
        plugins: [solid({ ssr: true })],
        test: {
          name: "ssr",
          environment: "node",
          include: ["test/server.test.{ts,tsx}"],
        },
      },
    ],
  },
})
