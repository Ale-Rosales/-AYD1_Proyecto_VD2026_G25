import { buildApp } from './app.js';
import { readConfig } from './config/env.js';

const config = readConfig();
const app = buildApp({ databaseUrl: config.databaseUrl, logger: true });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => { void app.close().catch(() => { process.exitCode = 1; }); });
}

try {
  await app.listen({ port: config.port, host: '0.0.0.0' });
} catch (error) {
  app.log.error(error);
  await app.close();
  process.exitCode = 1;
}
