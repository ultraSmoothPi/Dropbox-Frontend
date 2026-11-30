import LineLinkClient from "./line-link-client"

// This is the LIFF primary redirect URL. LINE initially puts the extra path
// in liff.state, and the LIFF SDK restores it before the client reads it.
export default function Page() {
  return <LineLinkClient />
}
