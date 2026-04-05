/** JSON Schema for @fastify/env (AJV). `additionalProperties` is forced false by the plugin. */
export const envJsonSchema = {
  type: "object",
  required: ["DATABASE_URL"],
  properties: {
    NODE_ENV: {
      type: "string",
      enum: ["development", "production", "test"],
      default: "development",
    },
    DATABASE_URL: { type: "string" },
  },
} as const;
