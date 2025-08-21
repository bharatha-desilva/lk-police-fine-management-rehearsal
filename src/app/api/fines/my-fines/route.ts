import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions, users } from '@/lib/auth';
import { getFinesByDriverId } from '@/lib/fines';


export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only drivers can view their own fines
    if (session.user.role !== 'DRIVER') {
      return NextResponse.json(
        { success: false, message: 'Forbidden - Only drivers can view fines' },
        { status: 403 }
      );
    }

    // Get fines for the current user
    const userFines = getFinesByDriverId(session.user.id);

    return NextResponse.json({
      success: true,
      message: 'Fines retrieved successfully',
      fines: userFines,
    });
  } catch (error) {
    console.error('Error fetching fines:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
