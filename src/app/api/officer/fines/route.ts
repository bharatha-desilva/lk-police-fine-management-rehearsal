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

    // Only officers can access their own issued fines
    if (session.user.role !== 'OFFICER') {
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
      officerId: session.user.id,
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
          driver: {
            select: {
              name: true,
              email: true,
              licenseNumber: true,
            },
          },
          violationType: {
            select: {
              name: true,
              description: true,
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
      filteredFines = fines.filter((fine: any) => 
        fine.driver.name.toLowerCase().includes(searchLower) ||
        fine.driver.licenseNumber.toLowerCase().includes(searchLower) ||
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
    console.error('Error fetching officer fines:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only officers can issue fines
    if (session.user.role !== 'OFFICER') {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      driverId,
      violationTypeId,
      locationAddress,
      locationLat,
      locationLng,
      notes,
      amount,
    } = body;

    // Validate required fields
    if (!driverId || !violationTypeId || !amount) {
      return NextResponse.json(
        { success: false, message: 'Driver, violation type, and amount are required' },
        { status: 400 }
      );
    }

    // Verify driver exists
    const driver = await prisma.user.findFirst({
      where: {
        id: driverId,
        role: 'DRIVER',
      },
    });

    if (!driver) {
      return NextResponse.json(
        { success: false, message: 'Driver not found' },
        { status: 404 }
      );
    }

    // Verify violation type exists
    const violationType = await prisma.violationType.findUnique({
      where: { id: violationTypeId },
    });

    if (!violationType) {
      return NextResponse.json(
        { success: false, message: 'Violation type not found' },
        { status: 404 }
      );
    }

    // Create the fine
    const fine = await prisma.fine.create({
      data: {
        driverId,
        officerId: session.user.id,
        violationTypeId,
        amount: parseFloat(amount),
        status: 'PENDING',
        locationAddress: locationAddress?.trim() || null,
        locationLat: locationLat ? parseFloat(locationLat) : null,
        locationLng: locationLng ? parseFloat(locationLng) : null,
        notes: notes?.trim() || null,
        issuedAt: new Date(),
      },
      include: {
        driver: {
          select: {
            name: true,
            email: true,
            licenseNumber: true,
          },
        },
        violationType: {
          select: {
            name: true,
            description: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Fine issued successfully',
      fine,
    });
  } catch (error) {
    console.error('Error issuing fine:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
