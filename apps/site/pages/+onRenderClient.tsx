import { hydrate } from "@solidjs/web"
import type { PageContextClient } from "vike/types"
import { App } from "@/components/app"

export function onRenderClient(pageContext: PageContextClient) {
  hydrate(() => <App pageContext={pageContext} />, document.getElementById("root")!)
}
