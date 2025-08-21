import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get fine with all related data
    const fine = await prisma.fine.findFirst({
      where: {
        id: params.id,
        driverId: session.user.id, // Ensure driver can only access their own fines
      },
      include: {
        violationType: {
          select: {
            name: true,
            description: true,
            fineAmount: true,
            category: true,
            severityLevel: true,
          },
        },
        officer: {
          select: {
            name: true,
            badgeNumber: true,
            station: true,
          },
        },
        fineNotes: {
          orderBy: { createdAt: 'desc' },
          include: {
            officer: {
              select: {
                name: true,
                badgeNumber: true,
              },
            },
          },
        },
      },
    });

    if (!fine) {
      return NextResponse.json(
        { success: false, message: 'Fine not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Fine details retrieved successfully',
      fine,
    });
  } catch (error) {
    console.error('Error fetching fine details:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
