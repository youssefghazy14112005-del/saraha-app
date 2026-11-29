import app from './app.js';
import { config } from './config.js';
import { bootstrapDB } from './db/connection.js';

try {
  await bootstrapDB();
  const server = app.listen(config.port, () => console.log(`Sarah App API listening on port ${config.port}`));
  const shutdown = async () => {
    server.close(async () => {
      const mongoose = await import('mongoose');
      await mongoose.default.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('Could not start Sarah App API:', error);
  process.exit(1);
}
