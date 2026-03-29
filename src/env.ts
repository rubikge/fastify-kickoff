import { envSchema } from 'env-schema';
import { Type, Static } from '@sinclair/typebox';
import 'dotenv/config';

const schema = Type.Object({
  PORT: Type.Number({ default: 3000 }),
  NODE_ENV: Type.Union(
    [Type.Literal('development'), Type.Literal('production'), Type.Literal('test')],
    { default: 'development' },
  ),
  DATABASE_URL: Type.Optional(Type.String({ format: 'uri' })),
});

export type Env = Static<typeof schema>;

export const env = envSchema<Env>({
  schema,
  dotenv: true,
  data: process.env,
});
