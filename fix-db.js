const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const prods = await prisma.product.findMany({ where: { categoryId: "all" } });
  console.log(prods);
  
  if (prods.length === 0) {
    await prisma.category.delete({ where: { id: "all" } });
    console.log("Deleted 'all' category");
  } else {
    // If there are products, change them to something else or delete them
    // Let's just output them for now
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
