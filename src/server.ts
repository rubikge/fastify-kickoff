import "dotenv/config";
import Fastify from "fastify";
import { type TypeBoxTypeProvider, TypeBoxValidatorCompiler } from "@fastify/type-provider-typebox";
import { app } from "./app.js";

const PORT = Number(process.env.PORT ?? 3006);

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? "info",
  },
})
  .setValidatorCompiler(TypeBoxValidatorCompiler)
  .withTypeProvider<TypeBoxTypeProvider>();

await fastify.register(app);
await fastify.listen({ port: PORT, host: "0.0.0.0" });
