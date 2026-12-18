export type Chronotype = "night" | "day"

export type BadgeMode = "lite" | "overdrive"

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
