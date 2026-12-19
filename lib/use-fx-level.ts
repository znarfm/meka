"use client"

import * as React from "react"
import { fxLevel, onFxChange, type FxLevel } from "@/lib/fx"

const serverFxLevel = (): FxLevel => "full"

export function useFxLevel() {
  return React.useSyncExternalStore(onFxChange, fxLevel, serverFxLevel)
}
