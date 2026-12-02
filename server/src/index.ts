// Starts the API. npm run dev (restarts on save) or npm start.
import { app } from './app.ts';
import { config } from './config.ts';
import { pool } from './db/pool.ts';

const server = app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});

// Hosts stop the process with SIGTERM: finish open requests, then close the database pool
function shutdown() {
  server.close(() => {
    void pool.end().then(() => process.exit(0));
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
