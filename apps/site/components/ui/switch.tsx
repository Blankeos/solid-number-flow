import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import * as SwitchPrimitive from "@kobalte/core/switch"
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web"
import { children, omit, Show } from "solid-js"

import { cn } from "@/utils/cn"

const Switch = SwitchPrimitive.Root
const SwitchDescription = SwitchPrimitive.Description
const SwitchErrorMessage = SwitchPrimitive.ErrorMessage

type SwitchControlProps = SwitchPrimitive.SwitchControlProps & {
  class?: string | undefined
  children?: JSX.Element
}

const SwitchControl = <T extends ValidComponent = "input">(
  props: PolymorphicProps<T, SwitchControlProps>
) => {
  const others = omit(props as SwitchControlProps, "class", "children")
  return (
    <>
      <SwitchPrimitive.Input
        class={cn(
          "[&:focus-visible+div]:outline-none [&:focus-visible+div]:ring-2 [&:focus-visible+div]:ring-ring [&:focus-visible+div]:ring-offset-2 [&:focus-visible+div]:ring-offset-background",
          props.class
        )}
      />
      <SwitchPrimitive.Control
        class={cn(
          "inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-input transition-[color,background-color,box-shadow] data-[disabled]:cursor-not-allowed data-[checked]:bg-primary data-[disabled]:opacity-50",
          props.class
        )}
        {...others}
      >
        {props.children}
      </SwitchPrimitive.Control>
    </>
  )
}

type SwitchThumbProps = SwitchPrimitive.SwitchThumbProps & { class?: string | undefined }

const SwitchThumb = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, SwitchThumbProps>
) => {
  const others = omit(props as SwitchThumbProps, "class")
  return (
    <SwitchPrimitive.Thumb
      class={cn(
        "pointer-events-none block size-5 translate-x-0 rounded-full bg-background shadow-lg ring-0 transition-transform data-[checked]:translate-x-5",
        props.class
      )}
      {...others}
    />
  )
}

type SwitchLabelProps = SwitchPrimitive.SwitchLabelProps & { class?: string | undefined }

const SwitchLabel = <T extends ValidComponent = "label">(
  props: PolymorphicProps<T, SwitchLabelProps>
) => {
  const others = omit(props as SwitchLabelProps, "class")
  return (
    <SwitchPrimitive.Label
      class={cn(
        "font-medium text-sm leading-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-70",
        props.class
      )}
      {...others}
    />
  )
}

export { Switch, SwitchControl, SwitchDescription, SwitchErrorMessage, SwitchLabel, SwitchThumb }

// ---

type SwitchCompProps = ComponentProps<typeof Switch> & {
  label?: JSX.Element
  controlProps?: SwitchControlProps
  thumbProps?: SwitchThumbProps
  labelProps?: SwitchLabelProps
}

const SwitchComp = (props: SwitchCompProps) => {
  const others = omit(props, "label", "controlProps", "thumbProps", "labelProps")

  const label = children(() => props.label)

  return (
    <SwitchPrimitive.Root class={cn("flex items-center space-x-2", others.class)} {...others}>
      <SwitchControl {...props.controlProps}>
        <SwitchThumb {...props.thumbProps} />
      </SwitchControl>
      <Show when={label()}>
        <SwitchLabel {...props.labelProps}>{label()}</SwitchLabel>
      </Show>
    </SwitchPrimitive.Root>
  )
}

export { SwitchComp }
