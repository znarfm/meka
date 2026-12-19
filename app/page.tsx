import { preload } from "react-dom"
import { PersonaWizard } from "@/components/neon-spec/persona-wizard"

export default function Page() {
  preload("/fonts/rajdhani-500-core.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  })
  preload("/fonts/rajdhani-600-core.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  })
  preload("/fonts/rajdhani-700-core.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  })
  preload("/fonts/jetbrains-mono-core.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  })

  return <PersonaWizard />
}
