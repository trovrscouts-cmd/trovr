const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const data = await prisma.scoutShortlist.findMany();
    console.log("ScoutShortlist count:", data.length);
  } catch (e) {
    console.error("Error Name:", e.name);
    console.error("Error Message:", e.message);
  }
}

main().finally(() => prisma.$disconnect());
