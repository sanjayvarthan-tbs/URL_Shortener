const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.link.deleteMany();
  await prisma.link.create({
    data: {
      code: 'EXAMPL1',
      url: 'https://example.com/docs',
      clicks: 3,
      lastClicked: new Date()
    }
  });
  console.log('seeded');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => await prisma.$disconnect());
