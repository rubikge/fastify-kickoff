import "dotenv/config";
import * as test from "node:test";
import { type TypeBoxTypeProvider, TypeBoxValidatorCompiler } from "@fastify/type-provider-typebox";
import Fastify from "fastify";
import { app } from "../src/app.js";

export type TestContext = {
  after: typeof test.after;
};

async function build(t: TestContext) {
  const fastify = Fastify()
    .setValidatorCompiler(TypeBoxValidatorCompiler)
    .withTypeProvider<TypeBoxTypeProvider>();
  await fastify.register(app);
  await fastify.ready();
  t.after(() => void fastify.close());
  return fastify;
}

export { build };
