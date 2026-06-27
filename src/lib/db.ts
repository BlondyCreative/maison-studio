import { Pool } from "pg";

// Pool de conexiones reutilizable. Se crea una sola vez y se cachea en el
// objeto global para sobrevivir al hot-reload de desarrollo.
const globalForDb = globalThis as unknown as { _pgPool?: Pool };

export function getPool(): Pool {
  if (!globalForDb._pgPool) {
    globalForDb._pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 10,
    });
  }
  return globalForDb._pgPool;
}
