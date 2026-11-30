import { Suspense } from "react"
import LineLinkClient from "../line-link-client"

export default function Page({ params }: { params: Promise<{ code: string }> }) {
  return (
    <Suspense fallback={<main className="flex min-h-svh items-center justify-center p-4 text-sm text-muted-foreground">Preparing secure LINE link…</main>}>
      <LinkPage params={params} />
    </Suspense>
  )
}

async function LinkPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return <LineLinkClient code={code} />
}
