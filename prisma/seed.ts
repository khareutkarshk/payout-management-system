import "dotenv/config";
import { prisma } from "../src/lib/prisma"; // Use shared Prisma client setup with correctly loaded env

async function main() {
  const user = await prisma.user.create({
    data: {
      username: "utkarsh",
      email: "utkarsh@test.com",
    },
  });

  const brand = await prisma.brand.create({
    data: {
      name: "Nike",
    },
  });

  console.log(user);
  console.log(brand);
}

main()
  .finally(() => prisma.$disconnect());