import { createRoot, flush } from "solid-js"
import { afterEach, describe, expect, it, vi } from "vitest"

const media = vi.hoisted(() => {
  const listeners = new Set<(event: { matches: boolean }) => void>()
  return {
    matches: false,
    listeners,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }
})
vi.mock("number-flow/lite", async (original) => ({
  ...(await original<object>()),
  canAnimate: true,
  prefersReducedMotion: media,
}))

import { useCanAnimate } from "../src"

function run(props?: { respectMotionPreference: boolean }) {
  const result = createRoot((dispose) => ({ canAnimate: useCanAnimate(props), dispose }))
  flush()
  return result
}

afterEach(() => {
  media.matches = false
})

describe("useCanAnimate", () => {
  it("is true when the browser can animate and motion is fine", () => {
    const { canAnimate, dispose } = run()
    expect(canAnimate()).toBe(true)
    dispose()
  })

  it("follows the reduced motion preference, until disposed", () => {
    const { canAnimate, dispose } = run()
    media.listeners.forEach((listener) => {
      listener({ matches: true })
    })
    flush()
    expect(canAnimate()).toBe(false)
    dispose()
    expect(media.listeners.size).toBe(0)
  })

  it("can ignore the preference", () => {
    media.matches = true
    const { canAnimate, dispose } = run({ respectMotionPreference: false })
    expect(canAnimate()).toBe(true)
    dispose()
  })
})
