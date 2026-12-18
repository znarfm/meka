import { installAgentSignal } from "@/lib/agent-signal"
import { installFx } from "@/lib/fx"
import { installHaptics } from "@/lib/haptics"
import { installInputModality } from "@/lib/input-modality"
import { installSound } from "@/lib/sound"

// The page-wide behaviors the skin relies on: the FX level, interface sounds,
// haptics, keyboard-or-pointer focus tracking, and the signal shown when an
// agent changes something. Each listens at the document, so they're
// installed once, however many <Cyber> roots there are.
let installed = false

function installCyber() {
  if (installed || typeof document === "undefined") return
  installed = true
  installFx()
  installSound()
  installHaptics()
  installInputModality()
  installAgentSignal()
}

export { installCyber }
