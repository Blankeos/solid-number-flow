import { render } from "@solidjs/web"
import { createMemo, createSignal, flush, Loading } from "solid-js"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import NumberFlow, { type NumberFlowElement, NumberFlowGroup, type Trend } from "../src"

let host: HTMLDivElement
let dispose: (() => void) | undefined

function mount(ui: Parameters<typeof render>[0]) {
  dispose = render(ui, host)
  flush()
  return [...host.querySelectorAll<NumberFlowElement>("number-flow")]
}

/** Records the update steps of an element, in the order they happen. */
function record(el: NumberFlowElement, name: string, log: string[]) {
  const proto = Object.getPrototypeOf(Object.getPrototypeOf(el))
  const setData = Object.getOwnPropertyDescriptor(proto, "data")!.set!
  vi.spyOn(el, "willUpdate").mockImplementation(() => void log.push(`${name}:will`))
  vi.spyOn(el, "didUpdate").mockImplementation(() => void log.push(`${name}:did`))
  Object.defineProperty(el, "data", {
    configurable: true,
    set(data) {
      log.push(`${name}:data=${data.valueAsString}`)
      setData.call(el, data)
    },
  })
}

const digits = (el: NumberFlowElement) =>
  [...el.shadowRoot!.querySelectorAll(".digit:not([inert])")].map((digit) =>
    (digit as HTMLElement).style.getPropertyValue("--current")
  )

beforeEach(() => {
  host = document.createElement("div")
  document.body.append(host)
})
afterEach(() => {
  dispose?.()
  dispose = undefined
  host.remove()
  vi.restoreAllMocks()
})

describe("NumberFlow", () => {
  it("renders the formatted value", () => {
    const [el] = mount(() => (
      <NumberFlow
        value={1234.5}
        locales="en-US"
        format={{ style: "currency", currency: "USD" }}
        prefix="~"
        suffix="/mo"
      />
    ))
    expect(el!.getAttribute("aria-label")).toBe("~$1,234.50/mo")
    expect(el!.getAttribute("role")).toBe("img")
    expect(el!.created).toBe(true)
    expect(digits(el!)).toEqual(["1", "2", "3", "4", "5", "0"])
  })

  it("measures before the new data and animates after it", () => {
    const [value, setValue] = createSignal(1)
    const [el] = mount(() => <NumberFlow value={value()} locales="en-US" />)
    const log: string[] = []
    record(el!, "a", log)

    setValue(2)
    flush()

    expect(log).toEqual(["a:will", "a:data=2", "a:did"])
    expect(el!.getAttribute("aria-label")).toBe("2")
  })

  it("measures before the rest of the page changes", () => {
    const [value, setValue] = createSignal(1)
    const [el] = mount(() => (
      <div>
        <p>{value()}</p>
        <NumberFlow value={value()} locales="en-US" />
        <p>{value()}</p>
      </div>
    ))
    const seen: string[] = []
    const text = () => [...host.querySelectorAll("p")].map((p) => p.textContent).join()
    vi.spyOn(el!, "willUpdate").mockImplementation(() => void seen.push(`will ${text()}`))
    vi.spyOn(el!, "didUpdate").mockImplementation(() => void seen.push(`did ${text()}`))

    setValue(2)
    flush()

    expect(seen).toEqual(["will 1,1", "did 2,2"])
  })

  it.each([
    ["alone", (ui: () => any) => ui()],
    ["in a group", (ui: () => any) => <NumberFlowGroup>{ui()}</NumberFlowGroup>],
  ])("measures again when an update held by async work lands (%s)", async (_name, wrap) => {
    const [value, setValue] = createSignal(1)
    const requests: (() => void)[] = []
    const doubled = createMemo(() => {
      const current = value()
      if (current === 1) return 2
      return new Promise<number>((resolve) => requests.push(() => resolve(current * 2)))
    })
    const [el] = mount(() => (
      <Loading fallback="loading">
        {wrap(() => (
          <NumberFlow value={value()} locales="en-US" />
        ))}
        <p>{doubled()}</p>
      </Loading>
    ))
    const log: string[] = []
    record(el!, "a", log)

    setValue(2)
    flush()
    await new Promise((resolve) => setTimeout(resolve))
    expect(log).not.toContain("a:data=2")

    // The page can scroll or change here, so the first measurement can't be used anymore.
    log.length = 0
    requests[0]!()
    await vi.waitFor(() => expect(host.querySelector("p")!.textContent).toBe("4"))
    expect(log).toEqual(["a:will", "a:data=2", "a:did"])
  })

  it("does nothing when the value stays the same", () => {
    const [value, setValue] = createSignal(1)
    const [color, setColor] = createSignal("red")
    const [el] = mount(() => <NumberFlow value={value()} class={color()} />)
    const log: string[] = []
    record(el!, "a", log)

    setValue(1)
    setColor("blue")
    flush()

    expect(log).toEqual([])
    expect(el!.className).toBe("blue")
  })

  it("lets the element animate itself when isolated", () => {
    const [value, setValue] = createSignal(1)
    const [isolate, setIsolate] = createSignal(true)
    const [el] = mount(() => <NumberFlow value={value()} isolate={isolate()} locales="en-US" />)
    expect(el!.batched).toBe(false)
    const log: string[] = []
    record(el!, "a", log)

    setValue(2)
    flush()
    // The element calls both itself, from inside the data setter.
    expect(log).toEqual(["a:data=2", "a:will", "a:did"])

    setIsolate(false)
    flush()
    expect(el!.batched).toBe(true)
  })

  it("applies option changes, and restores the default when an option is removed", () => {
    const [trend, setTrend] = createSignal<{ value?: Trend }>({ value: -1 })
    const [el] = mount(() => <NumberFlow value={1} trend={trend().value} />)
    const defaults = (el!.constructor as typeof NumberFlowElement).defaultProps
    expect(el!.trend).toBe(-1)
    expect(el!.spinTiming).toBe(defaults.spinTiming)

    setTrend({ value: 1 })
    flush()
    expect(el!.trend).toBe(1)

    setTrend({})
    flush()
    expect(el!.trend).toBe(defaults.trend)
  })

  it("applies options before the data that changes with them", () => {
    const [state, setState] = createSignal<{ value: number; trend: Trend }>({ value: 1, trend: 1 })
    const [el] = mount(() => <NumberFlow value={state().value} trend={state().trend} />)

    setState({ value: 2, trend: -1 })
    flush()

    expect(el!.computedTrend).toBe(-1)
  })

  it("calls animation handlers once, and only the current one", () => {
    const first = vi.fn()
    const second = vi.fn()
    const finish = vi.fn()
    const [handler, setHandler] = createSignal({ run: first })
    const [el] = mount(() => (
      <NumberFlow value={1} onAnimationsStart={handler().run} onAnimationsFinish={finish} />
    ))

    el!.dispatchEvent(new Event("animationsstart"))
    el!.dispatchEvent(new Event("animationsfinish"))
    expect(first).toHaveBeenCalledTimes(1)
    expect(finish).toHaveBeenCalledTimes(1)

    setHandler({ run: second })
    flush()
    el!.dispatchEvent(new Event("animationsstart"))
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it("forwards refs and attributes", () => {
    let ref: NumberFlowElement | undefined
    const [el] = mount(() => (
      <NumberFlow
        ref={(node) => {
          ref = node
        }}
        value={1}
        id="price"
        class="big"
        style={{ color: "red" }}
        willChange
      />
    ))
    expect(ref).toBe(el)
    expect(el!.id).toBe("price")
    expect(el!.className).toBe("big")
    expect(el!.style.color).toBe("red")
    expect(el!.hasAttribute("data-will-change")).toBe(true)
  })
})

describe("NumberFlowGroup", () => {
  it("measures every member before any changes, and animates them after all changed", () => {
    const [value, setValue] = createSignal(1)
    const [a, b] = mount(() => (
      <NumberFlowGroup>
        <NumberFlow value={value()} locales="en-US" />
        <NumberFlow value={value() * 2} locales="en-US" />
      </NumberFlowGroup>
    ))
    const log: string[] = []
    record(a!, "a", log)
    record(b!, "b", log)

    setValue(2)
    flush()

    expect(log).toEqual(["a:will", "b:will", "a:data=2", "b:data=4", "a:did", "b:did"])
  })

  it("animates members whose own value did not change", () => {
    const [value, setValue] = createSignal(1)
    const [a, b] = mount(() => (
      <NumberFlowGroup>
        <NumberFlow value={value()} locales="en-US" />
        <NumberFlow value={7} locales="en-US" />
      </NumberFlowGroup>
    ))
    const log: string[] = []
    record(a!, "a", log)
    record(b!, "b", log)

    setValue(2)
    flush()

    expect(log).toEqual(["a:will", "b:will", "a:data=2", "a:did", "b:did"])
  })

  it("stops tracking members that were removed", () => {
    const [value, setValue] = createSignal(1)
    const [shown, setShown] = createSignal(true)
    const [a, b] = mount(() => (
      <NumberFlowGroup>
        <NumberFlow value={value()} locales="en-US" />
        {shown() ? <NumberFlow value={value()} locales="en-US" /> : null}
      </NumberFlowGroup>
    ))
    setShown(false)
    flush()
    const log: string[] = []
    record(a!, "a", log)
    record(b!, "b", log)

    setValue(2)
    flush()

    expect(log).toEqual(["a:will", "a:data=2", "a:did"])
  })
})
