import { buildApp } from './app.js';

const start = async (): Promise<void> => {
  const app = await buildApp();
  const envPort = process.env.PORT != null ? Number(process.env.PORT) : undefined;
  const port = envPort ?? 3000;

  try {
    await app.listen({ port, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start().catch((err: unknown) => {
  process.stderr.write(`Fatal startup error: ${String(err)}\n`);
  process.exit(1);
});
