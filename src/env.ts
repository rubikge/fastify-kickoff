import { envSchema } from "env-schema";
import { Type, type Static } from "@sinclair/typebox";
import "dotenv/config";

const schema = Type.Object({
  NODE_ENV: Type.Union(
    [Type.Literal("development"), Type.Literal("production"), Type.Literal("test")],
    { default: "development" },
  ),
  DATABASE_URL: Type.String(),
});

export type Env = Static<typeof schema>;

export const env = envSchema<Env>({
  schema,
  dotenv: true,
  data: process.env,
});
