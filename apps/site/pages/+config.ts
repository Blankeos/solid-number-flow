import type { Config } from "vike/types"

// Vike renders with Solid through +onRenderHtml and +onRenderClient. Once vike-solid supports
// Solid 2 (https://github.com/vikejs/vike-solid/pull/272), it can take their place.
export default {
  prerender: true,
  passToClient: ["is404"],
  meta: {
    Layout: { env: { server: true, client: true } },
  },
} satisfies Config
