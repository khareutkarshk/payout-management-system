import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
	throw new Error("DATABASE_URL is required to initialize Prisma Client");
}

export const prisma = new PrismaClient({
	adapter: new PrismaPg({ connectionString }),
});

export { Prisma };
