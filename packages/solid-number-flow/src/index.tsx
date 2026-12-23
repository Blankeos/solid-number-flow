import type { JSX } from "@solidjs/web"
import NumberFlowLite, {
  type Data,
  define,
  type Format,
  formatToData,
  type Props,
  renderInnerHTML,
  type Value,
} from "number-flow/lite"
import {
  type Accessor,
  createContext,
  createEffect,
  createMemo,
  createRenderEffect,
  createSignal,
  type FlowProps,
  omit,
  onCleanup,
  onSettled,
  untrack,
  useContext,
  type VoidProps,
} from "solid-js"

export type { Format, NumberPartType, Trend, Value } from "number-flow/lite"
export * from "number-flow/plugins"

// Can't wait to not have to do this in React 19:
const OBSERVED_ATTRIBUTES = ["data", "digits"] as const
type ObservedAttribute = (typeof OBSERVED_ATTRIBUTES)[number]
export class NumberFlowElement extends NumberFlowLite {
  static observedAttributes = OBSERVED_ATTRIBUTES
  attributeChangedCallback(_attr: ObservedAttribute, _oldValue: string, _newValue: string) {
    // this[attr] = JSON.parse(newValue); This has errors, but it works without it, So I did not fix this anymore.
  }
}

define("number-flow", NumberFlowElement)

declare module "@solidjs/web" {
  namespace JSX {
    interface IntrinsicElements {
      "number-flow": JSX.HTMLAttributes<NumberFlowElement>
    }
  }
}

type BaseProps = JSX.HTMLAttributes<NumberFlowElement> &
  Partial<Props> & {
    isolate?: boolean
    willChange?: boolean
    onAnimationsStart?: (e: CustomEvent<undefined>) => void
    onAnimationsFinish?: (e: CustomEvent<undefined>) => void
  }

type NumberFlowImplProps = BaseProps & {
  data: Accessor<Data>
}

// You're supposed to cache these between uses:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toLocaleString
// Serialize to strings b/c React:
const formatters: Record<string, Intl.NumberFormat> = {}

// ===========================================================================
// IMPLEMENTATION (Equivalent to the React Class Component)
// ===========================================================================
function NumberFlowImpl(props: VoidProps<NumberFlowImplProps>) {
  let el: NumberFlowElement | undefined
  const group = useContext(NumberFlowGroupContext)
  group?.register(() => el)

  const rest = omit(
    props,
    "ref",
    "data",
    "digits",
    "isolate",
    "willChange",
    "transformTiming",
    "spinTiming",
    "opacityTiming",
    "animated",
    "respectMotionPreference",
    "trend",
    "plugins"
  )

  // Created before the effects below: a render effect first applies as soon as it's created, and
  // needs the element by then.
  const element = (
    // biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: it only displays a number
    <number-flow
      aria-label={props.data().valueAsString}
      {...rest}
      ref={[
        (node: NumberFlowElement) => {
          el = node
        },
        props.ref,
      ]}
      role="img"
      data-will-change={props.willChange ? "" : undefined}
      innerHTML={renderInnerHTML(props.data())}
    />
  )

  // Options are set before the data, because the element reads them when its data changes.
  createRenderEffect(
    () => {
      const defaults = NumberFlowElement.defaultProps
      return {
        batched: !props.isolate,
        transformTiming: props.transformTiming ?? defaults.transformTiming,
        spinTiming: props.spinTiming ?? defaults.spinTiming,
        opacityTiming: props.opacityTiming ?? defaults.opacityTiming,
        animated: props.animated ?? defaults.animated,
        respectMotionPreference: props.respectMotionPreference ?? defaults.respectMotionPreference,
        trend: props.trend ?? defaults.trend,
        plugins: props.plugins ?? defaults.plugins,
        digits: props.digits ?? defaults.digits,
      }
    },
    (options) => {
      if (el) Object.assign(el, options)
    }
  )

  // An update has three steps, and each one has to finish for the whole page before the next:
  // 1. Measure. Solid runs every compute function before it touches the DOM, so the old layout is
  //    still there (React: getSnapshotBeforeUpdate). An update held by async work is applied later,
  //    so step 2 then measures again: the page may have scrolled since.
  // 2. Set the data, along with the other DOM updates.
  // 3. Animate from the old layout to the new one, in an effect (React: componentDidUpdate).
  let measured = false
  const measure = () => {
    if (measured || !el?.created) return
    if (group) group.willUpdate()
    else if (!untrack(() => props.isolate)) el.willUpdate()
    measured = true
    queueMicrotask(() => {
      measured = false
    })
  }
  createRenderEffect(
    (prev?: Data) => {
      const data = props.data()
      if (prev) measure()
      return data
    },
    (data, prev) => {
      if (prev) measure()
      if (el) el.data = data
    }
  )
  createEffect(props.data, (_data, prev) => {
    measured = false
    if (!prev || !el) return
    if (group) group.didUpdate()
    else if (el.batched) el.didUpdate()
  })

  return element
}

// ===========================================================================
// ROOT
// ===========================================================================
export type NumberFlowProps = BaseProps & {
  value: Value
  locales?: Intl.LocalesArgument
  format?: Format
  prefix?: string
  suffix?: string
}

export default function NumberFlow(props: VoidProps<NumberFlowProps>) {
  const rest = omit(props, "value", "locales", "format", "prefix", "suffix")

  const localesString = createMemo(() => (props.locales ? JSON.stringify(props.locales) : ""))
  const formatString = createMemo(() => (props.format ? JSON.stringify(props.format) : ""))
  const data = createMemo(() => {
    const formatter = (formatters[`${localesString()}:${formatString()}`] ??= new Intl.NumberFormat(
      props.locales,
      props.format
    ))

    return formatToData(props.value, formatter, props.prefix, props.suffix)
  })

  return <NumberFlowImpl {...rest} data={data} />
}

// ===========================================================================
// NumberFlowGroup
// ===========================================================================

type GroupContext = {
  register: (getEl: () => NumberFlowElement | undefined) => void
  willUpdate: () => void
  didUpdate: () => void
}

const NumberFlowGroupContext = createContext<GroupContext | null>(null)

export function NumberFlowGroup(props: FlowProps) {
  const flows = new Set<() => NumberFlowElement | undefined>()
  let updating = false
  const pending = new WeakMap<NumberFlowElement, boolean>()

  const value: GroupContext = {
    register(getEl) {
      flows.add(getEl)
      onCleanup(() => {
        flows.delete(getEl)
      })
    },
    willUpdate() {
      if (updating) return
      updating = true
      // If this update is held by async work, its measurements are taken again when it lands.
      queueMicrotask(() => {
        updating = false
      })
      flows.forEach((getEl) => {
        const f = getEl()
        if (!f || !f.created) return
        f.willUpdate()
        pending.set(f, true)
      })
    },
    didUpdate() {
      flows.forEach((getEl) => {
        const f = getEl()
        if (!f || !pending.get(f)) return
        f.didUpdate()
        pending.delete(f)
      })
      updating = false
    },
  }

  return <NumberFlowGroupContext value={value}>{props.children}</NumberFlowGroupContext>
}

import {
  canAnimate as _canAnimate,
  prefersReducedMotion as _prefersReducedMotion,
} from "number-flow/lite"

function usePrefersReducedMotion() {
  const [prefersReducedMotion, set] = createSignal(false)

  onSettled(() => {
    set(_prefersReducedMotion?.matches ?? false)

    const onChange = ({ matches }: MediaQueryListEvent) => {
      set(matches)
    }
    _prefersReducedMotion?.addEventListener("change", onChange)

    return () => _prefersReducedMotion?.removeEventListener("change", onChange)
  })

  return prefersReducedMotion
}

/** Untested, but based on the implementation in https://github.com/barvian/number-flow/blob/main/packages/svelte/src/lib/index.ts. */
export function useCanAnimate(
  props: { respectMotionPreference: boolean } = { respectMotionPreference: true }
) {
  const [canAnimate, setCanAnimate] = createSignal(_canAnimate)

  onSettled(() => {
    setCanAnimate(_canAnimate)
  })

  const prefersReducedMotion = usePrefersReducedMotion()

  const canAnimateWithPreference = createMemo(() => {
    canAnimate() && !prefersReducedMotion()
  })

  const finalCanAnimate = createMemo(() => {
    return props.respectMotionPreference ? canAnimateWithPreference() : canAnimate()
  })

  return finalCanAnimate
}
