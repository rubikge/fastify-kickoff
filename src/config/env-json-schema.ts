import Type, { type Static } from "typebox";

const nodeEnvSchema = Type.Union(
  [Type.Literal("development"), Type.Literal("production"), Type.Literal("test")],
  { default: "development" },
);

/** TypeBox schema for @fastify/env (AJV). `additionalProperties` is forced false by the plugin. */
export const envSchema = Type.Object({
  NODE_ENV: Type.Optional(nodeEnvSchema),
  DATABASE_URL: Type.String(),
});

/** Resolved env after @fastify/env applies defaults (e.g. `NODE_ENV`). */
export type EnvConfig = Required<Static<typeof envSchema>>;
