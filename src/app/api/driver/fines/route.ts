import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only drivers can access their own fines
    if (session.user.role !== 'DRIVER') {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {
      driverId: session.user.id,
    };

    if (status && status !== 'all') {
      where.status = status;
    }

    // Get fines with related data
    const [fines, total] = await Promise.all([
      prisma.fine.findMany({
        where,
        skip,
        take: limit,
        orderBy: { issuedAt: 'desc' },
        include: {
          violationType: {
            select: {
              name: true,
              description: true,
            },
          },
          officer: {
            select: {
              name: true,
              badgeNumber: true,
            },
          },
        },
      }),
      prisma.fine.count({ where }),
    ]);

    // Apply search filter if provided
    let filteredFines = fines;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredFines = fines.filter(fine => 
        fine.violationType.name.toLowerCase().includes(searchLower) ||
        fine.locationAddress?.toLowerCase().includes(searchLower) ||
        fine.notes?.toLowerCase().includes(searchLower)
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Fines retrieved successfully',
      fines: filteredFines,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching driver fines:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
