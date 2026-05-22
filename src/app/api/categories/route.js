import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  const categories = await prisma.category.findMany();
  // Filter out any accidentally created "All" category
  const filteredCategories = categories.filter(c => c.id.toLowerCase() !== 'all');
  return NextResponse.json(filteredCategories);
}

export async function POST(request) {
  try {
    const { name } = await request.json();
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || Date.now().toString();
    
    if (id === 'all') {
      return NextResponse.json({ error: 'Cannot create category with name All' }, { status: 400 });
    }
    
    const existing = await prisma.category.findUnique({ where: { id } });
    if (existing) {
      return NextResponse.json({ error: 'Category already exists' }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: {
        id,
        name
      }
    });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
