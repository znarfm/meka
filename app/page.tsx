import { preload } from "react-dom"
import { PersonaWizard } from "@/components/neon-spec/persona-wizard"

const CORE_FONTS = [
  "/fonts/rajdhani-500-core.woff2",
  "/fonts/rajdhani-600-core.woff2",
  "/fonts/rajdhani-700-core.woff2",
  "/fonts/jetbrains-mono-core.woff2",
]

export default function Page() {
  for (const href of CORE_FONTS) {
    preload(href, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    })
  }

  return <PersonaWizard />
}
