import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Mock violation types data - in a real app, this would come from a database
let mockViolationTypes = [
  {
    id: '1',
    name: 'Speeding',
    description: 'Exceeding the posted speed limit',
    fineAmount: 150.00,
    category: 'Traffic',
    severityLevel: 'MEDIUM',
    isActive: true,
    createdAt: '2024-01-01T08:00:00Z',
  },
  {
    id: '2',
    name: 'Running Red Light',
    description: 'Failing to stop at a red traffic signal',
    fineAmount: 200.00,
    category: 'Traffic',
    severityLevel: 'HIGH',
    isActive: true,
    createdAt: '2024-01-01T08:00:00Z',
  },
  {
    id: '3',
    name: 'Illegal Parking',
    description: 'Parking in a restricted or prohibited area',
    fineAmount: 75.00,
    category: 'Parking',
    severityLevel: 'LOW',
    isActive: true,
    createdAt: '2024-01-01T08:00:00Z',
  },
  {
    id: '4',
    name: 'No Seat Belt',
    description: 'Driving without wearing a seat belt',
    fineAmount: 100.00,
    category: 'Safety',
    severityLevel: 'MEDIUM',
    isActive: true,
    createdAt: '2024-01-01T08:00:00Z',
  },
  {
    id: '5',
    name: 'Expired License',
    description: 'Driving with an expired driver\'s license',
    fineAmount: 250.00,
    category: 'Documentation',
    severityLevel: 'HIGH',
    isActive: true,
    createdAt: '2024-01-01T08:00:00Z',
  },
];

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

    const violationType = mockViolationTypes.find(vt => vt.id === params.id);

    if (!violationType) {
      return NextResponse.json(
        { success: false, message: 'Violation type not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Violation type retrieved successfully',
      data: violationType,
    });
  } catch (error) {
    console.error('Error fetching violation type:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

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

    // Only admins can update violation types
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, description, fineAmount, category, severityLevel, isActive } = body;

    const violationTypeIndex = mockViolationTypes.findIndex(vt => vt.id === params.id);

    if (violationTypeIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Violation type not found' },
        { status: 404 }
      );
    }

    // Update violation type
    mockViolationTypes[violationTypeIndex] = {
      ...mockViolationTypes[violationTypeIndex],
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(fineAmount !== undefined && { fineAmount: parseFloat(fineAmount) }),
      ...(category !== undefined && { category }),
      ...(severityLevel !== undefined && { severityLevel }),
      ...(isActive !== undefined && { isActive }),
    };

    return NextResponse.json({
      success: true,
      message: 'Violation type updated successfully',
      data: mockViolationTypes[violationTypeIndex],
    });
  } catch (error) {
    console.error('Error updating violation type:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // Only admins can delete violation types
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      );
    }

    const violationTypeIndex = mockViolationTypes.findIndex(vt => vt.id === params.id);

    if (violationTypeIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Violation type not found' },
        { status: 404 }
      );
    }

    // Delete violation type
    const deletedViolationType = mockViolationTypes.splice(violationTypeIndex, 1)[0];

    return NextResponse.json({
      success: true,
      message: 'Violation type deleted successfully',
      data: deletedViolationType,
    });
  } catch (error) {
    console.error('Error deleting violation type:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
