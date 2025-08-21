// Shared fines data - in a real app, this would come from a database
export let mockFines = [
  {
    id: '1',
    driverId: '1', // John Doe's ID
    violationType: 'Speeding',
    amount: 150.00,
    status: 'PENDING',
    locationAddress: 'Main Street, Downtown',
    issuedAt: '2024-01-15T10:00:00Z',
    paidAt: null,
    notes: 'Exceeded speed limit by 15 mph',
    officerName: 'Jane Smith',
  },
  {
    id: '2',
    driverId: '1', // John Doe's ID
    violationType: 'Running Red Light',
    amount: 200.00,
    status: 'PAID',
    locationAddress: 'Central Avenue & 5th Street',
    issuedAt: '2024-01-10T14:30:00Z',
    paidAt: '2024-01-12T09:15:00Z',
    notes: 'Failed to stop at red traffic signal',
    officerName: 'Mike Johnson',
  },
  {
    id: '3',
    driverId: '1', // John Doe's ID
    violationType: 'Illegal Parking',
    amount: 75.00,
    status: 'DISPUTED',
    locationAddress: 'Park Street, Shopping District',
    issuedAt: '2024-01-08T16:45:00Z',
    paidAt: null,
    notes: 'Parked in restricted zone',
    officerName: 'Sarah Wilson',
  },
];

// Helper functions for fines operations
export const getFinesByDriverId = (driverId: string) => {
  return mockFines.filter(fine => fine.driverId === driverId);
};

export const updateFineStatus = (fineId: string, status: string, paidAt?: string) => {
  const fineIndex = mockFines.findIndex(fine => fine.id === fineId);
  if (fineIndex !== -1) {
    mockFines[fineIndex] = {
      ...mockFines[fineIndex],
      status,
      ...(paidAt && { paidAt }),
    };
    return mockFines[fineIndex];
  }
  return null;
};

export const updateFineNotes = (fineId: string, notes: string) => {
  const fineIndex = mockFines.findIndex(fine => fine.id === fineId);
  if (fineIndex !== -1) {
    mockFines[fineIndex] = {
      ...mockFines[fineIndex],
      notes,
    };
    return mockFines[fineIndex];
  }
  return null;
};
