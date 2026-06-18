import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as dotenv from "dotenv";

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  const oficina = await prisma.collection.upsert({
    where: { slug: "oficina-ejecutiva" },
    update: {},
    create: {
      name: "Oficina Ejecutiva",
      slug: "oficina-ejecutiva",
      description: "Mobiliario de alto rendimiento para espacios de trabajo profesional.",
    },
  });

  const estancia = await prisma.collection.upsert({
    where: { slug: "estancia-modular" },
    update: {},
    create: {
      name: "Estancia Modular",
      slug: "estancia-modular",
      description: "Diseño funcional y estética minimalista para salas contemporáneas.",
    },
  });

  await prisma.product.upsert({
    where: { sku: "ARK-DESK-001" },
    update: {},
    create: {
      sku: "ARK-DESK-001",
      name: "Escritorio Minimalista Oak",
      description: "Escritorio de MDF con acabado roble. 160×80cm, altura ajustable.",
      price: 8500,
      stock: 12,
      collections: { connect: { id: oficina.id } },
    },
  });

  await prisma.product.upsert({
    where: { sku: "ARK-CHAIR-002" },
    update: {},
    create: {
      sku: "ARK-CHAIR-002",
      name: "Silla Ergonómica Pro",
      description: "Soporte lumbar adaptativo, asiento de malla transpirable. Certificada ISO.",
      price: 4200,
      stock: 3,
      collections: { connect: { id: oficina.id } },
    },
  });

  await prisma.product.upsert({
    where: { sku: "ARK-SHELF-003" },
    update: {},
    create: {
      sku: "ARK-SHELF-003",
      name: "Librero Modular Cubo",
      description: "Sistema de estantería modular. Paneles de triplay estructural 18mm.",
      price: 3800,
      stock: 20,
      collections: { connect: { id: estancia.id } },
    },
  });

  await prisma.product.upsert({
    where: { sku: "ARK-TABLE-004" },
    update: {},
    create: {
      sku: "ARK-TABLE-004",
      name: "Mesa de Centro Flotante",
      description: "Base de acero negro y superficie en MDF lacado blanco.",
      price: 5600,
      stock: 0,
      isActive: false,
      collections: { connect: { id: estancia.id } },
    },
  });

  console.log("✅ Database seeded successfully.");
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
