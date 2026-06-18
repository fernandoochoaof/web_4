import { db } from "@/server/db/client";

export async function getAllCustomers() {
  return await db.customer.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getCustomerById(id: string) {
  return await db.customer.findUnique({
    where: { id },
  });
}
