import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as bcrypt from "bcrypt";
import * as dotenv from "dotenv";

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🔐 Creando Superusuario inicial...");

  const email = "admin@arkomodular.com";
  const password = "admin123";
  const hashedPassword = await bcrypt.hash(password, 10);

  const superadmin = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: "SUPERADMIN",
    },
    create: {
      email,
      password: hashedPassword,
      name: "Super Admin Arko",
      role: "SUPERADMIN",
    },
  });

  console.log(`✅ Superusuario creado con éxito: ${superadmin.email}`);
  console.log("🚀 Ya puedes iniciar sesión con admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
