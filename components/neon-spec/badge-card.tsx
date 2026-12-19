"use client"

import * as React from "react"
import { toPng } from "html-to-image"
import { Download, RotateCcw } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HoloCard } from "@/components/ui/holo-card"
import { Meter } from "@/components/ui/meter"
import { Barcode } from "@/components/ui/micro"
import { Panel } from "@/components/ui/panel"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Separator } from "@/components/ui/separator"
import { notify } from "@/components/ui/toaster"
import type {
  BadgeMode,
  Chronotype,
  GeneratedBadgeResponse,
} from "@/lib/persona-types"

interface BadgeCardProps {
  name: string
  chronotype: Chronotype
  data: GeneratedBadgeResponse
  mode: BadgeMode
  onModeChange: (mode: BadgeMode) => void
  onReset: () => void
}

export function BadgeCard({
  name,
  chronotype,
  data,
  mode,
  onModeChange,
  onReset,
}: BadgeCardProps) {
  const cardRef = React.useRef<HTMLElement>(null)
  const [downloading, setDownloading] = React.useState(false)

  const { persona, avatars } = data
  const isOverdrive = mode === "overdrive"
  const isNight = chronotype === "night"
  const activeCopy = isOverdrive ? persona.overdrive : persona.lite
  const activeAvatar = isOverdrive
    ? (avatars.overdrive ?? avatars.lite)
    : (avatars.lite ?? avatars.overdrive)

  async function handleDownload() {
    if (!cardRef.current || downloading) return
    setDownloading(true)
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: isOverdrive ? "#07070c" : "#0e0e17",
        filter: (node) =>
          !(
            node instanceof HTMLElement && node.dataset.exportIgnore === "true"
          ),
      })
      const link = document.createElement("a")
      const slug = persona.codename.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      link.download = `meka-${slug}-${mode}.png`
      link.href = dataUrl
      link.click()
      notify("Badge exported", {
        tone: "success",
        description: `meka-${slug}-${mode}.png downloaded.`,
      })
    } catch (error) {
      console.error("Failed to export PNG:", error)
      notify("Export failed", {
        tone: "error",
        description: "The badge could not be rendered as PNG.",
      })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-6">
      <div data-export-ignore="true" className="w-full max-w-sm">
        <SegmentedControl
          label="Badge mode"
          value={mode}
          onValueChange={(next) => {
            if (next === "lite" || next === "overdrive") {
              onModeChange(next)
            }
          }}
          options={[
            { value: "lite", label: "Lite" },
            { value: "overdrive", label: "Overdrive" },
          ]}
          fill
        />
      </div>

      <HoloCard stack={isOverdrive ? 2 : 0} tilt={5} className="w-full">
        <article ref={cardRef} className="w-full">
          <Panel
            variant="titled"
            tone={isNight ? "signal" : "flag"}
            level={2}
            title={persona.codename}
            code="MEKA // PERSONA DOSSIER // 2027"
            actions={
              <Badge tone={isOverdrive ? "flag" : "signal"}>
                {activeCopy.archetype}
              </Badge>
            }
            footer={
              <>
                <span className="font-mono text-xs tracking-wider tabular-nums">
                  {persona.agentId}
                </span>
                <Barcode
                  value={persona.agentId}
                  size={24}
                  style={{
                    color: isOverdrive ? "var(--cy-flag)" : "var(--cy-signal)",
                  }}
                />
              </>
            }
          >
            <div className="flex items-center gap-4">
              <Avatar
                name={name}
                src={activeAvatar ?? undefined}
                size="lg"
                shape={isOverdrive ? "hex" : "cut"}
                decorative
                style={
                  {
                    "--size": isOverdrive ? "132px" : "92px",
                    "--cut": isOverdrive ? "20px" : "12px",
                  } as React.CSSProperties
                }
              />
              <div className="flex min-w-0 flex-col gap-1.5">
                <span data-kit="label">Operator</span>
                <span
                  className="truncate text-xl leading-tight font-semibold"
                  style={{ color: "var(--cy-ink-hi)" }}
                >
                  {name}
                </span>
                <span data-kit="hint">
                  {isNight ? "Night chronotype" : "Day chronotype"}
                </span>
              </div>
            </div>

            <Separator label="Telemetry" decorative />

            <div
              className={
                isOverdrive
                  ? "grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2"
                  : "grid grid-cols-1 gap-2"
              }
            >
              {persona.stats.slice(0, 6).map((stat) => {
                const raw =
                  stat.value > 10 ? Math.round(stat.value / 10) : stat.value
                const val = Math.max(1, Math.min(10, raw))
                return (
                  <Meter
                    key={stat.label}
                    label={stat.label}
                    value={val}
                    min={0}
                    max={10}
                    segments={10}
                  />
                )
              })}
            </div>

            <Alert tone="info" title="Fortune 2027" word="2027">
              &ldquo;{activeCopy.fortune2027}&rdquo;
            </Alert>
          </Panel>
        </article>
      </HoloCard>

      <div
        data-export-ignore="true"
        className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <Button
          type="button"
          size="sm"
          tone="ghost"
          onClick={onReset}
          className="w-full sm:w-auto"
        >
          <RotateCcw aria-hidden />
          NEW SCAN
        </Button>
        <Button
          type="button"
          size="md"
          tone="flag"
          cipher
          onClick={handleDownload}
          disabled={downloading}
          className="w-full sm:w-auto"
        >
          <Download aria-hidden />
          {downloading ? "EXPORTING..." : "DOWNLOAD PNG"}
        </Button>
      </div>
    </div>
  )
}
