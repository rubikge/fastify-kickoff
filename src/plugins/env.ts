import fastifyEnv from "@fastify/env";
import fp from "fastify-plugin";
import { envSchema, type EnvConfig } from "../config/env-json-schema.js";

declare module "fastify" {
  interface FastifyInstance {
    config: EnvConfig;
  }
}
export default fp(
  async (fastify) => {
    await fastify.register(fastifyEnv, {
      confKey: "config",
      schema: envSchema,
      dotenv: true,
    });
  },
  { name: "application-env" },
);
