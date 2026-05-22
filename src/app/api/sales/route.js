import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const filter = searchParams.get('filter') || 'today';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '50');
  const skip = (page - 1) * limit;

  const now = new Date();
  let startDate = new Date();
  let endDate = null;
  startDate.setHours(0, 0, 0, 0);

  if (filter === 'yesterday') {
    startDate.setDate(startDate.getDate() - 1);
    endDate = new Date(startDate);
    endDate.setHours(23, 59, 59, 999);
  } else if (filter === 'month') {
    startDate.setDate(1);
  } else if (filter === 'year') {
    startDate.setMonth(0, 1);
  }

  const dateFilter = { gte: startDate };
  if (endDate) {
    dateFilter.lte = endDate;
  }

  const where = { date: dateFilter };

  const [sales, totalCount] = await Promise.all([
    prisma.sale.findMany({
      where,
      orderBy: { date: 'desc' },
      include: { items: true },
      skip,
      take: limit,
    }),
    prisma.sale.count({ where }),
  ]);

  return NextResponse.json({
    sales,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    }
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    // body expected: { items: [], total_amount, payment_method, discount, orderType, tableNumber, userId, userName }

    const discount = body.discount || 0;
    const totalAfterDiscount = body.total_amount - discount;

    // Calculate real HPP from item costPrices
    let totalCost = 0;
    const itemsWithCost = [];

    for (const item of body.items) {
      // Look up actual costPrice from database
      let costPrice = 0;
      if (item.product_id) {
        const product = await prisma.product.findUnique({
          where: { id: item.product_id },
          select: { costPrice: true }
        });
        costPrice = product?.costPrice || 0;
      }
      totalCost += costPrice * item.quantity;
      itemsWithCost.push({ ...item, costPrice });
    }

    const subtotal = totalAfterDiscount / 1.1; // reverse tax
    const labaKotor = subtotal - totalCost; // Omset minus HPP (real calculation)
    const labaBersih = labaKotor * 0.7; // 30% operational cost assumption

    // 1. Create the sale
    const sale = await prisma.sale.create({
      data: {
        omset: totalAfterDiscount,
        labaKotor: labaKotor,
        labaBersih: labaBersih,
        discount: discount,
        paymentMethod: body.payment_method || 'cash',
        orderType: body.orderType || 'dine-in',
        tableNumber: body.tableNumber || null,
        userId: body.userId || null,
        userName: body.userName || null,
        items: {
          create: itemsWithCost.map(item => ({
            productId: item.product_id || 0,
            name: item.name || 'Custom Item',
            quantity: item.quantity,
            price: item.price,
            costPrice: item.costPrice || 0,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    // 2. Automatically decrement stock of linked materials (smart inventory lookup)
    try {
      const allMaterials = await prisma.material.findMany();
      if (allMaterials.length > 0) {
        for (const item of body.items) {
          const nameLower = item.name.toLowerCase();
          const qty = item.quantity;

          // Check if item is a drink or food
          const isDrink = !nameLower.includes('baso') && 
                          !nameLower.includes('kentang') && 
                          !nameLower.includes('ubi') && 
                          !nameLower.includes('roti') && 
                          !nameLower.includes('pisang') && 
                          !nameLower.includes('cireng') && 
                          !nameLower.includes('makanan');

          for (const mat of allMaterials) {
            const matNameLower = mat.name.toLowerCase();
            let amountToDecrement = 0;

            // Kopi / Beans deduction
            if ((nameLower.includes('kopi') || nameLower.includes('brew') || nameLower.includes('v60') || nameLower.includes('espresso') || nameLower.includes('black') || nameLower.includes('latte')) && 
                (matNameLower.includes('kopi') || matNameLower.includes('beans') || matNameLower.includes('biji'))) {
              if (mat.unit.toLowerCase().startsWith('kg')) {
                amountToDecrement = 0.015 * qty; // 15 grams in Kg
              } else {
                amountToDecrement = 15 * qty; // 15 grams or units
              }
            }

            // Susu / Milk deduction
            if ((nameLower.includes('latte') || nameLower.includes('creamy') || nameLower.includes('thai') || nameLower.includes('green') || nameLower.includes('matcha') || nameLower.includes('coklat')) && 
                (matNameLower.includes('susu') || matNameLower.includes('milk') || matNameLower.includes('sapi'))) {
              if (mat.unit.toLowerCase().startsWith('kg') || mat.unit.toLowerCase().startsWith('l')) {
                amountToDecrement = 0.15 * qty; // 150ml in Kg/L
              } else {
                amountToDecrement = 150 * qty; // 150ml
              }
            }

            // Gula Aren / Sugar deduction
            if ((nameLower.includes('aren') || nameLower.includes('sweet') || nameLower.includes('manis')) && 
                (matNameLower.includes('gula') || matNameLower.includes('aren') || matNameLower.includes('sugar') || matNameLower.includes('sirop') || matNameLower.includes('sirup'))) {
              if (mat.unit.toLowerCase().startsWith('kg') || mat.unit.toLowerCase().startsWith('l')) {
                amountToDecrement = 0.02 * qty; // 20ml/gr in Kg/L
              } else {
                amountToDecrement = 20 * qty;
              }
            }

            // Cup Sablon / Straw deduction (for drinks only)
            if (isDrink) {
              if (matNameLower.includes('cup') || matNameLower.includes('gelas') || matNameLower.includes('sablon')) {
                amountToDecrement = 1 * qty;
              }
              if (matNameLower.includes('sedotan') || matNameLower.includes('straw')) {
                amountToDecrement = 1 * qty;
              }
            }

            if (amountToDecrement > 0) {
              // Decrement the material stock safely
              const finalAmount = Math.round(amountToDecrement);
              await prisma.material.update({
                where: { id: mat.id },
                data: {
                  stock: {
                    decrement: finalAmount > 0 ? finalAmount : 1 // at least 1 unit if round to 0
                  }
                }
              });
            }
          }
        }
      }
    } catch (invErr) {
      // Don't fail the whole transaction if inventory decrement fails, just log it
      console.error('Inventory auto-decrement error:', invErr);
    }

    return NextResponse.json({ success: true, order: sale });
  } catch (error) {
    console.error('Error creating sale:', error);
    return NextResponse.json({ success: false, error: 'Failed to create sale' }, { status: 500 });
  }
}
