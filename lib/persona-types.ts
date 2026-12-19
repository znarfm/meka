export type Chronotype = "night" | "day"

export type BadgeMode = "lite" | "overdrive"

export function isChronotype(value: unknown): value is Chronotype {
  return value === "night" || value === "day"
}

export function isBadgeMode(value: unknown): value is BadgeMode {
  return value === "lite" || value === "overdrive"
}

export interface PersonaInput {
  name: string
  hobbies: string[]
  profession: string
  chronotype: Chronotype
}

export interface PersonaStat {
  label: string
  value: number
}

export interface PersonaModeContent {
  archetype: string
  fortune2027: string
}

export interface PersonaProfile {
  codename: string
  agentId: string
  stats: PersonaStat[]
  lite: PersonaModeContent
  overdrive: PersonaModeContent
}

export interface GeneratedBadgeResponse {
  persona: PersonaProfile
  avatars: {
    lite: string | null
    overdrive: string | null
  }
}
