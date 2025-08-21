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

    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('isActive');
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {};
    
    if (isActive !== null) {
      where.isActive = isActive === 'true';
    }
    
    if (category) {
      where.category = category;
    }

    // Get violation types from database
    const [violationTypes, total] = await Promise.all([
      prisma.violationType.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      prisma.violationType.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Violation types retrieved successfully',
      violationTypes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching violation types:', error);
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

    // Only admins can create violation types
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, description, fineAmount, category, severityLevel, isActive } = body;

    // Validate required fields
    if (!name || !fineAmount || !severityLevel) {
      return NextResponse.json(
        { success: false, message: 'Name, fine amount, and severity level are required' },
        { status: 400 }
      );
    }

    // Check if violation type already exists
    const existingViolationType = await prisma.violationType.findUnique({
      where: { name },
    });

    if (existingViolationType) {
      return NextResponse.json(
        { success: false, message: 'Violation type with this name already exists' },
        { status: 400 }
      );
    }

    // Create new violation type
    const newViolationType = await prisma.violationType.create({
      data: {
        name,
        description,
        fineAmount: parseFloat(fineAmount),
        category,
        severityLevel,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Violation type created successfully',
      data: newViolationType,
    });
  } catch (error) {
    console.error('Error creating violation type:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
