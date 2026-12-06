import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { airportSchema, articleSchema, testRecordSchema } from './lib/schema.ts';

/** 测试时可用环境变量指向夹具目录；正式构建只读取 src/content。 */
const airportDir = process.env.AIRPORT_DIR ?? './src/content/airports';
const testDir = process.env.TESTS_DIR ?? './src/content/tests';

export const collections = {
  airports: defineCollection({
    loader: glob({ pattern: '**/[^_]*.md', base: airportDir }),
    schema: airportSchema,
  }),
  tests: defineCollection({
    loader: glob({ pattern: '**/[^_]*.md', base: testDir }),
    schema: testRecordSchema,
  }),
  articles: defineCollection({
    loader: glob({ pattern: '**/[^_]*.md', base: './src/content/articles' }),
    schema: articleSchema,
  }),
};
