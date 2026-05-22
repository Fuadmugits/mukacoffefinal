const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany();
  let updatedCount = 0;
  for (const p of products) {
    const hasMedal = /[🏅🥇🏆]/.test(p.name);
    if (hasMedal) {
      const cleanName = p.name.replace(/[\u{1F300}-\u{1F9FF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[🏅🥇🏆]/gu, '').trim();
      await prisma.product.update({
        where: { id: p.id },
        data: { name: cleanName, isBestSeller: true }
      });
      updatedCount++;
    }
  }
  console.log(`Updated ${updatedCount} products`);
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
