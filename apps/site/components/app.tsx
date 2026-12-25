import { type Component, createContext, type ParentComponent, useContext } from "solid-js"
import type { PageContext } from "vike/types"

declare global {
  namespace Vike {
    interface Config {
      Layout?: ParentComponent
    }
    interface PageContext {
      Page: Component
    }
  }
}

const Context = createContext<PageContext>()

export const usePageContext = () => useContext(Context)

/** The page inside its layout, the same on the server and in the browser. */
export function App(props: { pageContext: PageContext }) {
  // One page per load: Vike does full page navigations here, so this never changes.
  const { Page, config } = props.pageContext
  const Layout = config.Layout!

  return (
    <Context value={props.pageContext}>
      <Layout>
        <Page />
      </Layout>
    </Context>
  )
}
