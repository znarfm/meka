"use client"

import { Briefcase, Plus, User } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { RadioGroup } from "@/components/ui/radio-group"
import { TextField } from "@/components/ui/text-field"
import { Toggle } from "@/components/ui/toggle"
import { isChronotype, type Chronotype } from "@/lib/persona-types"

interface NameFieldProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

export function NameField({ value, onChange, onSubmit }: NameFieldProps) {
  return (
    <TextField
      label="Name"
      icon={<User aria-hidden />}
      autoFocus
      required
      enterKeyHint="next"
      autoComplete="name"
      value={value}
      onValueChange={onChange}
      onKeyDown={(event) => {
        if (event.key === "Enter" && value.trim()) onSubmit()
      }}
      placeholder="Kira"
      hint="Printed on your persona badge."
    />
  )
}

interface HobbiesFieldProps {
  hobbies: string[]
  options: string[]
  customHobby: string
  onCustomHobbyChange: (value: string) => void
  onToggle: (hobby: string) => void
  onAddCustom: () => void
}

export function HobbiesField({
  hobbies,
  options,
  customHobby,
  onCustomHobbyChange,
  onToggle,
  onAddCustom,
}: HobbiesFieldProps) {
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {options.map((hobby) => (
          <Toggle
            key={hobby}
            cipher
            pressed={hobbies.includes(hobby)}
            onPressedChange={() => onToggle(hobby)}
          >
            {hobby}
          </Toggle>
        ))}
      </div>

      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            label="Custom hobby"
            enterKeyHint="done"
            value={customHobby}
            onValueChange={onCustomHobbyChange}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                onAddCustom()
              }
            }}
            placeholder="Custom hobby..."
            clearable
          />
        </div>
        <Button
          type="button"
          size="sm"
          tone="secondary"
          onClick={onAddCustom}
          disabled={!customHobby.trim()}
        >
          <Plus aria-hidden />
          ADD
        </Button>
      </div>
    </>
  )
}

interface ProfessionFieldProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

export function ProfessionField({
  value,
  onChange,
  onSubmit,
}: ProfessionFieldProps) {
  return (
    <TextField
      label="Current profession"
      icon={<Briefcase aria-hidden />}
      autoFocus
      required
      enterKeyHint="next"
      autoComplete="organization-title"
      value={value}
      onValueChange={onChange}
      onKeyDown={(event) => {
        if (event.key === "Enter" && value.trim()) onSubmit()
      }}
      placeholder="Software Engineer"
    />
  )
}

interface ChronotypeFieldProps {
  value: Chronotype
  onChange: (value: Chronotype) => void
  error: string | null
  onRetry: () => void
}

export function ChronotypeField({
  value,
  onChange,
  error,
  onRetry,
}: ChronotypeFieldProps) {
  return (
    <>
      <RadioGroup
        label="Chronotype"
        value={value}
        onValueChange={(next) => {
          if (isChronotype(next)) onChange(next)
        }}
        options={[
          {
            value: "night",
            label: "Night",
            hint: "Best after dark. The city is your daylight.",
          },
          {
            value: "day",
            label: "Day",
            hint: "Best in daylight. Early starts, clear head.",
          },
        ]}
      />

      {error && (
        <Alert
          tone="danger"
          title="Generation failed"
          action={
            <Button type="button" size="sm" tone="secondary" onClick={onRetry}>
              RETRY
            </Button>
          }
        >
          {error}
        </Alert>
      )}
    </>
  )
}
