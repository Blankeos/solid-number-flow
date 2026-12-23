import { renderToString } from "@solidjs/web"
import { describe, expect, it } from "vitest"
import NumberFlow, { NumberFlowGroup } from "../src"

describe("server rendering", () => {
  it("renders the number inside a declarative shadow root", () => {
    const html = renderToString(() => <NumberFlow value={123} prefix="~" class="big" />)
    expect(html).toContain("<number-flow")
    expect(html).toContain('class="big"')
    expect(html).toContain('aria-label="~123"')
    expect(html).toContain('shadowrootmode="open"')
    expect(html).toMatch(/>~123<\/span\s*>/)
  })

  it("renders groups", () => {
    const html = renderToString(() => (
      <NumberFlowGroup>
        <NumberFlow value={1} />
        <NumberFlow value={2} />
      </NumberFlowGroup>
    ))
    expect(html.match(/<number-flow/g)).toHaveLength(2)
  })
})
