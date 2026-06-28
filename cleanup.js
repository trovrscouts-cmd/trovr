const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = 'trovrscout@gmail.com';
  const user = await prisma.user.findUnique({ where: { email } });
  
  if (user) {
    console.log("Found user, deleting associated records...");
    await prisma.account.deleteMany({ where: { userId: user.id } });
    await prisma.session.deleteMany({ where: { userId: user.id } });
    await prisma.profile.deleteMany({ where: { userId: user.id } });
    await prisma.coachProfile.deleteMany({ where: { userId: user.id } });
    await prisma.user.delete({ where: { id: user.id } });
    console.log("User and associations deleted completely.");
  } else {
    console.log("User not found in DB. Might be an orphaned account record.");
    // Try to delete orphaned accounts
    const accounts = await prisma.account.findMany();
    let deleted = false;
    for (const acc of accounts) {
      // We don't have email in Account directly, but we can check if it has a matching User
      const u = await prisma.user.findUnique({ where: { id: acc.userId } });
      if (!u) {
        await prisma.account.delete({ where: { id: acc.id } });
        console.log(`Deleted orphaned account ${acc.id}`);
        deleted = true;
      }
    }
    if (!deleted) console.log("No orphaned accounts found.");
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
