import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions, users } from '@/lib/auth';
import { mockFines, updateFineStatus, updateFineNotes } from '@/lib/fines';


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

    // Only drivers can dispute their own fines
    if (session.user.role !== 'DRIVER') {
      return NextResponse.json(
        { success: false, message: 'Forbidden - Only drivers can dispute fines' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { reason } = body;

    if (!reason) {
      return NextResponse.json(
        { success: false, message: 'Dispute reason is required' },
        { status: 400 }
      );
    }

    const fineIndex = mockFines.findIndex(fine => fine.id === params.id);

    if (fineIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Fine not found' },
        { status: 404 }
      );
    }

    const fine = mockFines[fineIndex];

    // Check if the fine belongs to the current user
    if (fine.driverId !== session.user.id) {
      return NextResponse.json(
        { success: false, message: 'Forbidden - You can only dispute your own fines' },
        { status: 403 }
      );
    }

    // Check if the fine is already paid
    if (fine.status === 'PAID') {
      return NextResponse.json(
        { success: false, message: 'Cannot dispute a paid fine' },
        { status: 400 }
      );
    }

    // Check if the fine is already disputed
    if (fine.status === 'DISPUTED') {
      return NextResponse.json(
        { success: false, message: 'Fine is already disputed' },
        { status: 400 }
      );
    }

    // Update fine status to disputed
    updateFineStatus(params.id, 'DISPUTED');
    const updatedFine = updateFineNotes(params.id, `${fine.notes}\n\nDISPUTE REASON: ${reason}`);

    return NextResponse.json({
      success: true,
      message: 'Fine disputed successfully',
      data: updatedFine,
    });
  } catch (error) {
    console.error('Error disputing fine:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
