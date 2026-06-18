import { createRequire } from "module";
import { defineConfig } from "prisma/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const require = createRequire(import.meta.url);
require("dotenv").config();

const DATABASE_URL: string | undefined = process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("[Prisma] No se encontró una URL de base de datos (POSTGRES_URL_NON_POOLING o DATABASE_URL)");
}

export default defineConfig({
  earlyAccess: true,
  datasource: {
    url: DATABASE_URL,
  },
  migrate: {
    async adapter() {
      const pool = new Pool({ connectionString: DATABASE_URL });
      return new PrismaPg(pool);
    },
  },
});
