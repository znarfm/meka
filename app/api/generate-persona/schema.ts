import { Type } from "@google/genai"

const modeContentSchema = {
  type: Type.OBJECT,
  properties: {
    archetype: { type: Type.STRING },
    fortune2027: { type: Type.STRING },
  },
  required: ["archetype", "fortune2027"],
}

export const personaSchema = {
  type: Type.OBJECT,
  properties: {
    codename: { type: Type.STRING },
    agentId: { type: Type.STRING },
    stats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.INTEGER },
        },
        required: ["label", "value"],
      },
    },
    lite: modeContentSchema,
    overdrive: modeContentSchema,
  },
  required: ["codename", "agentId", "stats", "lite", "overdrive"],
}
