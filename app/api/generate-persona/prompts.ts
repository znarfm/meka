import type { PersonaInput } from "@/lib/persona-types"

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2)
    .padEnd(2, "X")
}

function chronotypeDescription(chronotype: PersonaInput["chronotype"]): string {
  return chronotype === "night"
    ? "Nightcrawler (nocturnal night-owl thriving in neon rain and midnight terminals)"
    : "Daywalker (solar operator thriving in chrome daylight and megatower skylines)"
}

export function buildPersonaPrompt(input: PersonaInput): string {
  const hobbiesText = input.hobbies.join(", ")
  const timeVibe = chronotypeDescription(input.chronotype)

  return `Create a cyberpunk digital agent ID badge for:
- Name: ${input.name}
- Current Profession: ${input.profession}
- Hobbies: ${hobbiesText}
- Chronotype: ${timeVibe}

Return JSON matching the schema:
- codename: 1-word punchy uppercase cyberpunk handle (e.g. CIPHER, RONIN, VEX, NOVA)
- agentId: unique agent ID formatted "MEKA-2027-XXXX-${initials(input.name)}" where X are digits
- stats: EXACTLY 6 cyberpunk RPG attributes in this exact order: REFLEX, INTELLECT, TECH, COOL, BODY, EMPATHY — each an integer from 2 to 10 tailored to their profession, hobbies, and chronotype
- lite: Corporate / general sleek mode:
  - archetype: crisp uppercase corporate-cyber archetype (e.g. "NIGHT OWL DEV", "SYSTEMS ARCHITECT")
  - fortune2027: 1 concise, inspiring cyberpunk fortune cookie message specifically for the year 2027 (max 16 words)
- overdrive: Playful, cheeky, full cyberpunk character mode:
  - archetype: bold playful uppercase street-cyber archetype (e.g. "NEON CODE GREMLIN", "CHROME SAMURAI")
  - fortune2027: 1 playful, cheeky cyberpunk fortune cookie prophecy specifically for the year 2027 (max 16 words)`
}

export function buildAvatarPrompts(input: PersonaInput): {
  lite: string
  overdrive: string
} {
  const hobbiesText = input.hobbies.join(", ")
  const timeVibe = chronotypeDescription(input.chronotype)
  const night = input.chronotype === "night"

  return {
    lite: `Stylish corporate-cyberpunk character portrait of a futuristic ${input.profession} whose hobbies include ${hobbiesText}, ${timeVibe}. Tailored dark cyberpunk blazer or sleek smart-casual corp attire, subtle cybernetic glasses or lanyard badge, holding a sleek prop related to ${input.profession} or ${hobbiesText}, bold vibrant solid studio backdrop (${night ? "hot magenta-pink" : "warm cyber amber-gold"}), crisp clean anime-editorial illustration style, bust portrait, no text or watermarks.`,
    overdrive: `Playful, hyper-stylized full cyberpunk character portrait of an eccentric futuristic ${input.profession} obsessed with ${hobbiesText}, ${timeVibe}. Expressive mischievous grin, glowing holographic visor, neon cybernetic implants and playful glowing accessories inspired by ${hobbiesText}, electric ${night ? "cyan and neon magenta" : "solar orange and acid yellow"} lighting against a dark neon-lit cityscape, vibrant collectible card art style, bust portrait, no text or watermarks.`,
  }
}
