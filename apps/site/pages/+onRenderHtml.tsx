import { generateHydrationScript, renderToString } from "@solidjs/web"
import { dangerouslySkipEscape, escapeInject } from "vike/server"
import type { PageContextServer } from "vike/types"
import { App } from "@/components/app"

const TITLE = "Solid Number Flow"
const DESCRIPTION =
  "A SolidJS component to transition, format, and localize numbers. Forked from @barvian/number-flow."

export function onRenderHtml(pageContext: PageContextServer) {
  let head = ""
  const page = renderToString(() => <App pageContext={pageContext} />, {
    onHead: (html) => {
      head = html
    },
  })

  return escapeInject`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${TITLE}</title>
    <meta name="description" content="${DESCRIPTION}" />
    <meta property="og:title" content="${TITLE}" />
    <meta property="og:description" content="${DESCRIPTION}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:creator" content="@carlo_taleon" />
    <link rel="icon" href="/favicon.ico" />
    ${dangerouslySkipEscape(generateHydrationScript())}
    ${dangerouslySkipEscape(head)}
  </head>
  <body>
    <div id="root">${dangerouslySkipEscape(page)}</div>
  </body>
</html>`
}
