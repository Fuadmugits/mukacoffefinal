import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET - List all users (without PIN)
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        role: true,
      },
      orderBy: { id: 'asc' }
    });
    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

// POST - Create new user
export async function POST(request) {
  try {
    const { name, pin, role } = await request.json();

    if (!name || !pin) {
      return NextResponse.json({ error: 'Nama dan PIN wajib diisi' }, { status: 400 });
    }

    if (pin.length < 4) {
      return NextResponse.json({ error: 'PIN minimal 4 digit' }, { status: 400 });
    }

    if (!['owner', 'kasir'].includes(role)) {
      return NextResponse.json({ error: 'Role harus "owner" atau "kasir"' }, { status: 400 });
    }

    // Check duplicate PIN
    const existingPin = await prisma.user.findFirst({ where: { pin } });
    if (existingPin) {
      return NextResponse.json({ error: 'PIN sudah digunakan oleh user lain' }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: { name, pin, role },
      select: { id: true, name: true, role: true }
    });

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: 'Gagal membuat user' }, { status: 500 });
  }
}

// PUT - Update user (name, pin, role)
export async function PUT(request) {
  try {
    const { id, name, pin, role } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (role && ['owner', 'kasir'].includes(role)) updateData.role = role;
    if (pin) {
      if (pin.length < 4) {
        return NextResponse.json({ error: 'PIN minimal 4 digit' }, { status: 400 });
      }
      // Check duplicate PIN (exclude current user)
      const existingPin = await prisma.user.findFirst({
        where: { pin, NOT: { id } }
      });
      if (existingPin) {
        return NextResponse.json({ error: 'PIN sudah digunakan oleh user lain' }, { status: 400 });
      }
      updateData.pin = pin;
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, name: true, role: true }
    });

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Gagal mengupdate user' }, { status: 500 });
  }
}

// DELETE - Remove user
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id'));

    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Prevent deleting the last owner
    const user = await prisma.user.findUnique({ where: { id } });
    if (user?.role === 'owner') {
      const ownerCount = await prisma.user.count({ where: { role: 'owner' } });
      if (ownerCount <= 1) {
        return NextResponse.json({ error: 'Tidak bisa menghapus owner terakhir' }, { status: 400 });
      }
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Gagal menghapus user' }, { status: 500 });
  }
}
