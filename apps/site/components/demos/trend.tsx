import type { Trend } from "number-flow"
import { createSignal, For, onSettled, Show } from "solid-js"
import NumberFlow from "solid-number-flow"
import Demo, { type DemoProps } from "@/components/demos/base-demo"
import Code from "@/components/demos/snippets/trend.mdx"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useCycle } from "@/hooks/use-cycle"

const NUMBERS = [20, 19]

const TRENDS: Record<string, Trend | undefined> = {
  default: undefined,
  "+1": 1,
  "0": 0,
  "-1": -1,
}

const TRIGGER_CLASS =
  "flex items-center gap-1 rounded-md px-2 py-1 text-xs outline-none transition-colors hover:bg-zinc-800"

function TriggerContent(props: { option: string }) {
  return (
    <>
      <code class="text-muted text-zinc-500">trend:</code>
      <code class="font-semibold">{props.option}</code>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="ml-0.5 size-3.5 text-muted-foreground opacity-50"
      >
        <path d="M6 9l6 6l6 -6" />
      </svg>
    </>
  )
}

export default function TrendDemo(props: Omit<DemoProps, "children" | "code">) {
  const [value, cycleValue] = useCycle(NUMBERS)
  const [option, setOption] = createSignal<keyof typeof TRENDS>("default")
  const trend = () => TRENDS[option()]

  // Kobalte 2.1.1's menus don't hydrate: their ids differ between the server and the client.
  const [isHydrated, setHydrated] = createSignal(false)
  onSettled(() => {
    setHydrated(true)
  })

  return (
    <Demo
      {...props}
      code={Code}
      title={
        <Show
          when={isHydrated()}
          fallback={
            <button type="button" class={TRIGGER_CLASS}>
              <TriggerContent option={option()} />
            </button>
          }
        >
          <DropdownMenu>
            <DropdownMenuTrigger class={TRIGGER_CLASS}>
              <TriggerContent option={option()} />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuRadioGroup
                value={option()}
                onChange={(v) => setOption(v as keyof typeof TRENDS)}
              >
                <For each={Object.keys(TRENDS)}>
                  {(key) => (
                    <DropdownMenuRadioItem value={key}>
                      <code class="font-semibold">{key}</code>
                    </DropdownMenuRadioItem>
                  )}
                </For>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </Show>
      }
      onClick={cycleValue}
    >
      <div class="~text-3xl/4xl flex items-center gap-4">
        <NumberFlow
          locales="en-US"
          trend={trend()}
          style={{ "--number-flow-char-height": "0.85em" }}
          value={value()}
          class="font-semibold text-4xl text-primary"
        />
      </div>
    </Demo>
  )
}
