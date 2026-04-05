import fastifyEnv from "@fastify/env";
import fp from "fastify-plugin";
import { envJsonSchema } from "../config/env-json-schema.js";

export default fp(
  async (fastify) => {
    await fastify.register(fastifyEnv, {
      confKey: "config",
      schema: envJsonSchema,
      dotenv: true,
    });
  },
  { name: "application-env" },
);

declare module "fastify" {
  interface FastifyInstance {
    config: {
      NODE_ENV: "development" | "production" | "test";
      DATABASE_URL: string;
    };
  }
}
