import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  const materials = await prisma.material.findMany();
  return NextResponse.json(materials);
}

export async function POST(request) {
  const body = await request.json();
  const material = await prisma.material.create({
    data: {
      name: body.name,
      unit: body.unit,
      stock: body.stock,
    },
  });
  return NextResponse.json(material);
}

export async function PUT(request) {
  const body = await request.json();
  const material = await prisma.material.update({
    where: { id: body.id },
    data: { stock: body.stock },
  });
  return NextResponse.json(material);
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get('id'));
  await prisma.material.delete({
    where: { id },
  });
  return NextResponse.json({ success: true });
}
