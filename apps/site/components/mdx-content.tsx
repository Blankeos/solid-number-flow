import { useMDXComponents } from "@/components/markdown.context"

export const MDXContent = (props: { code: any }) => {
  const components = useMDXComponents()
  return <props.code components={components} />
}
