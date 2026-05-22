import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  const products = await prisma.product.findMany({
    include: { category: true }
  });
  return NextResponse.json(products);
}

export async function POST(request) {
  try {
    const data = await request.json();
    const newProduct = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: Number(data.price),
        costPrice: Number(data.costPrice) || 0,
        categoryId: data.categoryId,
        priceDisplay: data.priceDisplay || null,
        image: data.image || null,
        isBestSeller: Boolean(data.isBestSeller),
      }
    });
    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error('Error adding product:', error);
    return NextResponse.json({ success: false, error: 'Failed to add product' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const updatedProduct = await prisma.product.update({
      where: { id: data.id },
      data: {
        price: Number(data.price),
        costPrice: Number(data.costPrice) || 0,
        priceDisplay: data.priceDisplay || null,
        name: data.name,
        description: data.description,
        categoryId: data.categoryId,
        image: data.image || null,
        isBestSeller: Boolean(data.isBestSeller),
      }
    });
    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id'));
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete product' }, { status: 500 });
  }
}
