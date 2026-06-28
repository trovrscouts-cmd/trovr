const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const players = await prisma.user.findMany({
      where: { role: "PLAYER" },
      include: {
        profile: true,
        stats: true,
      },
      take: 50,
    });
    console.log("Players count:", players.length);
  } catch (e) {
    console.error("Error Name:", e.name);
    console.error("Error Message:", e.message);
  }
}

main().finally(() => prisma.$disconnect());
