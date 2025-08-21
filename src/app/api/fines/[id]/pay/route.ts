import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions, users } from '@/lib/auth';
import { mockFines, updateFineStatus } from '@/lib/fines';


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

    // Only drivers can pay their own fines
    if (session.user.role !== 'DRIVER') {
      return NextResponse.json(
        { success: false, message: 'Forbidden - Only drivers can pay fines' },
        { status: 403 }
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
        { success: false, message: 'Forbidden - You can only pay your own fines' },
        { status: 403 }
      );
    }

    // Check if the fine is already paid
    if (fine.status === 'PAID') {
      return NextResponse.json(
        { success: false, message: 'Fine is already paid' },
        { status: 400 }
      );
    }

    // Check if the fine is disputed
    if (fine.status === 'DISPUTED') {
      return NextResponse.json(
        { success: false, message: 'Cannot pay a disputed fine' },
        { status: 400 }
      );
    }

    // Update fine status to paid
    const updatedFine = updateFineStatus(params.id, 'PAID', new Date().toISOString());

    return NextResponse.json({
      success: true,
      message: 'Fine paid successfully',
      data: updatedFine,
    });
  } catch (error) {
    console.error('Error paying fine:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
