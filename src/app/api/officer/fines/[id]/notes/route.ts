import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// Add a new note to a fine
export async function POST(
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

    // Only officers can add notes to their own fines
    if (session.user.role !== 'OFFICER') {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { content } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, message: 'Note content is required' },
        { status: 400 }
      );
    }

    // Verify the fine exists and belongs to the officer
    const fine = await prisma.fine.findFirst({
      where: {
        id: params.id,
        officerId: session.user.id,
      },
    });

    if (!fine) {
      return NextResponse.json(
        { success: false, message: 'Fine not found' },
        { status: 404 }
      );
    }

    // Add the note
    const note = await prisma.fineNote.create({
      data: {
        content: content.trim(),
        fineId: params.id,
        officerId: session.user.id,
      },
      include: {
        officer: {
          select: {
            name: true,
            badgeNumber: true,
          },
        },
      },
    });

    // Get updated fine with all notes
    const updatedFine = await prisma.fine.findFirst({
      where: {
        id: params.id,
        officerId: session.user.id,
      },
      include: {
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
            licenseNumber: true,
            phoneNumber: true,
          },
        },
        violationType: {
          select: {
            name: true,
            description: true,
            fineAmount: true,
            category: true,
            severityLevel: true,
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

    return NextResponse.json({
      success: true,
      message: 'Note added successfully',
      fine: updatedFine,
    });
  } catch (error) {
    console.error('Error adding note:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Update the main notes of a fine
export async function PATCH(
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

    // Only officers can update notes on their own fines
    if (session.user.role !== 'OFFICER') {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { notes } = body;

    // Verify the fine exists and belongs to the officer
    const fine = await prisma.fine.findFirst({
      where: {
        id: params.id,
        officerId: session.user.id,
      },
    });

    if (!fine) {
      return NextResponse.json(
        { success: false, message: 'Fine not found' },
        { status: 404 }
      );
    }

    // Update the fine notes
    const updatedFine = await prisma.fine.update({
      where: {
        id: params.id,
      },
      data: {
        notes: notes?.trim() || null,
      },
      include: {
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
            licenseNumber: true,
            phoneNumber: true,
          },
        },
        violationType: {
          select: {
            name: true,
            description: true,
            fineAmount: true,
            category: true,
            severityLevel: true,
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

    return NextResponse.json({
      success: true,
      message: 'Notes updated successfully',
      fine: updatedFine,
    });
  } catch (error) {
    console.error('Error updating notes:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
