const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const categories = [
  { id: 'all', name: 'All' },
  { id: 'manual', name: 'MANUAL BREW' },
  { id: 'coffee', name: 'BASED COFFEE & SIGNATURE' },
  { id: 'tea', name: 'TEA BASED' },
  { id: 'mocktail', name: 'MOCKTAIL & SQUASH' },
  { id: 'food', name: 'MAKANAN' }
];

const products = [
  // Manual Brew
  { id: 101, name: 'V60', categoryId: 'manual', price: 15000, costPrice: 5000, description: 'Kopi Arabika khusus diolah nganggo metode tuang', image: 'https://images.unsplash.com/photo-1544787210-2213d84ad960?auto=format&fit=crop&q=80&w=400' },
  { id: 102, name: 'JAVANESE', categoryId: 'manual', price: 20000, costPrice: 7000, description: 'Kopi Arabika khusus diolah nganggo metode tuang, di tambah Es', image: 'https://images.unsplash.com/photo-1544787210-2213d84ad960?auto=format&fit=crop&q=80&w=400' },
  { id: 103, name: 'KALITA PLAT', categoryId: 'manual', price: 15000, costPrice: 5000, description: 'Kopi Arabika khusus diolah nganggo metode tuang', image: 'https://images.unsplash.com/photo-1544787210-2213d84ad960?auto=format&fit=crop&q=80&w=400' },
  { id: 104, name: 'VIETNAM DRIP', categoryId: 'manual', price: 20000, costPrice: 8000, description: 'Kopi robusta ditambahan susu kental sareng krimer nganggo metode tuang', image: 'https://images.unsplash.com/photo-1544787210-2213d84ad960?auto=format&fit=crop&q=80&w=400' },

  // Based Coffee & Signature
  { id: 201, name: 'ESPRESSO', categoryId: 'coffee', price: 8000, costPrice: 3000, description: 'Pure concentrated coffee shot.', image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&q=80&w=400' },
  { id: 202, name: 'LONG BLACK', categoryId: 'coffee', price: 10000, costPrice: 3500, description: 'Espresso with hot water.', image: '/assets/americano.png' },
  { id: 203, name: 'BLACK HONEY', categoryId: 'coffee', price: 15000, costPrice: 5000, description: 'Black coffee with honey.', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400' },
  { id: 204, name: 'AREN CREAMY LATTE', categoryId: 'coffee', price: 15000, costPrice: 6000, description: 'Creamy latte with palm sugar.', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400' },
  { id: 205, name: 'MUKA CREAMY LATTE', categoryId: 'coffee', price: 12000, costPrice: 4500, description: 'Signature creamy latte.', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400' },
  { id: 206, name: 'CARAMEL CREAMY LATTE', categoryId: 'coffee', price: 15000, costPrice: 6000, description: 'Creamy caramel latte.', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400' },
  { id: 207, name: 'VANILLA CREAMY LATTE', categoryId: 'coffee', price: 15000, costPrice: 6000, description: 'Creamy vanilla latte.', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400' },

  // Tea Based
  { id: 301, name: 'THAI TEA', categoryId: 'tea', price: 5000, costPrice: 2000, priceDisplay: 'Rp 5.000 - Rp 10.000', description: 'Teh Thailand kalayan krim sareng susu kentel kalayan metode aduk', image: 'https://images.unsplash.com/photo-1550586671-f71ee1557052?auto=format&fit=crop&q=80&w=400' },
  { id: 302, name: 'THAI GREEN TEA', categoryId: 'tea', price: 7000, costPrice: 3000, priceDisplay: 'Rp 7.000 - Rp 12.000', description: 'teh hejo kalawan krim na susu kentel kalawan metoda aduk', image: 'https://images.unsplash.com/photo-1550586671-f71ee1557052?auto=format&fit=crop&q=80&w=400' },
  { id: 303, name: 'MATCHA LATTE', categoryId: 'tea', price: 12000, costPrice: 5000, description: 'bubuk matcha jeng sirop basajan kalawan cara diaduk', image: 'https://images.unsplash.com/photo-1550586671-f71ee1557052?auto=format&fit=crop&q=80&w=400' },
  { id: 304, name: 'MILK COKLAT', categoryId: 'tea', price: 10000, costPrice: 4000, description: 'Bubuk coklat di campur sareng susu', image: 'https://images.unsplash.com/photo-1550586671-f71ee1557052?auto=format&fit=crop&q=80&w=400' },

  // Mocktail & Squash
  { id: 401, name: 'MOCKTAIL MARKISA', categoryId: 'mocktail', price: 15000, costPrice: 5000, description: 'Passion fruit mocktail.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400' },
  { id: 402, name: 'MOCKTAIL ORANGE', categoryId: 'mocktail', price: 15000, costPrice: 5000, description: 'Orange mocktail.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400' },
  { id: 403, name: 'MOCKTAIL LEMON', categoryId: 'mocktail', price: 15000, costPrice: 5000, description: 'Lemon mocktail.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400' },
  { id: 404, name: 'MOCKTAIL COFFEE', categoryId: 'mocktail', price: 15000, costPrice: 6000, description: 'Coffee mocktail.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400' },
  { id: 405, name: 'SQUASH ORANGE', categoryId: 'mocktail', price: 10000, costPrice: 3500, description: 'Orange squash.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400' },
  { id: 406, name: 'SQUASH MARKISA', categoryId: 'mocktail', price: 10000, costPrice: 3500, description: 'Passion fruit squash.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400' },
  { id: 407, name: 'SQUASH LEMON', categoryId: 'mocktail', price: 10000, costPrice: 3500, description: 'Lemon squash.', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400' },

  // Makanan
  { id: 501, name: 'BASO IKAN', categoryId: 'food', price: 10000, costPrice: 4000, description: 'Baso eusi lauk', image: 'https://images.unsplash.com/photo-1589113331526-9d82136e0d3f?auto=format&fit=crop&q=80&w=400' },
  { id: 502, name: 'KENTANG GORENG', categoryId: 'food', price: 12000, costPrice: 4000, description: 'Kentang n atos d olah teras di goreng', image: 'https://images.unsplash.com/photo-1589113331526-9d82136e0d3f?auto=format&fit=crop&q=80&w=400' },
  { id: 503, name: 'UBI MOZZARELA', categoryId: 'food', price: 10000, costPrice: 4000, description: 'Hui ungu di lebeutna aya mozzarela', image: 'https://images.unsplash.com/photo-1589113331526-9d82136e0d3f?auto=format&fit=crop&q=80&w=400' },
  { id: 504, name: 'ROTI BAKAR', categoryId: 'food', price: 10000, costPrice: 3500, description: 'Roti eusi keju di bakar', image: 'https://images.unsplash.com/photo-1589113331526-9d82136e0d3f?auto=format&fit=crop&q=80&w=400' },
  { id: 505, name: 'PISANG COKLAT', categoryId: 'food', price: 10000, costPrice: 3000, description: 'Pisang eusi coklat di lapis ku kulit lumpia', image: '/assets/pisang-kriuk.png' },
  { id: 506, name: 'CIRENG KUAH KEJU', categoryId: 'food', price: 10000, costPrice: 3500, description: 'Cireng ngeusi daging hayam, jeung kuah krim', image: '/assets/cireng.png' }
];

const users = [
  { id: 1, name: 'Owner', pin: '1234', role: 'owner' },
  { id: 2, name: 'Kasir', pin: '5678', role: 'kasir' },
];

async function main() {
  // Add categories
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: {
        id: cat.id,
        name: cat.name,
      },
    });
  }

  // Add products
  for (const prod of products) {
    await prisma.product.upsert({
      where: { id: prod.id },
      update: { costPrice: prod.costPrice },
      create: {
        id: prod.id,
        name: prod.name,
        categoryId: prod.categoryId,
        price: prod.price,
        costPrice: prod.costPrice,
        priceDisplay: prod.priceDisplay,
        description: prod.description,
        image: prod.image,
      },
    });
  }

  // Add users
  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {},
      create: {
        id: u.id,
        name: u.name,
        pin: u.pin,
        role: u.role,
      },
    });
  }

  console.log('Seed completed! Users: Owner (PIN: 1234), Kasir (PIN: 5678)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
