'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Fine {
  id: string;
  violationType: string;
  amount: number;
  status: string;
  locationAddress: string | null;
  issuedAt: string;
  paidAt: string | null;
  notes: string | null;
  officerName: string;
}

export default function FinesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Check if user is authenticated and is a driver
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    } else if (status === 'authenticated' && session?.user?.role !== 'DRIVER') {
      // Redirect non-drivers to dashboard with a message
      router.push('/dashboard?message=Only drivers can access fines');
    }
  }, [status, session, router]);

  // Fetch fines for the current user
  useEffect(() => {
    if (session?.user?.role === 'DRIVER') {
      fetchFines();
    }
  }, [session]);

  const fetchFines = async () => {
    try {
      const response = await fetch('/api/fines/my-fines');
      if (response.ok) {
        const data = await response.json();
        setFines(data.fines || []);
      }
    } catch (error) {
      console.error('Error fetching fines:', error);
    } finally {
      setLoading(false);
    }
  };

  const payFine = async (fineId: string) => {
    try {
      const response = await fetch(`/api/fines/${fineId}/pay`, {
        method: 'POST',
      });

      if (response.ok) {
        // Update the fine status in the local state
        setFines(
          fines.map((fine) =>
            fine.id === fineId
              ? { ...fine, status: 'PAID', paidAt: new Date().toISOString() }
              : fine
          )
        );
      }
    } catch (error) {
      console.error('Error paying fine:', error);
    }
  };

  const disputeFine = async (fineId: string) => {
    const reason = prompt('Please provide a reason for disputing this fine:');
    if (!reason) return;

    try {
      const response = await fetch(`/api/fines/${fineId}/dispute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      });

      if (response.ok) {
        setFines(
          fines.map((fine) =>
            fine.id === fineId ? { ...fine, status: 'DISPUTED' } : fine
          )
        );
      }
    } catch (error) {
      console.error('Error disputing fine:', error);
    }
  };

  // Filter fines based on search term and status
  const filteredFines = fines.filter((fine) => {
    const matchesSearch =
      fine.violationType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.locationAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.officerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' || fine.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'default';
      case 'PENDING':
        return 'destructive';
      case 'DISPUTED':
        return 'secondary';
      case 'CANCELLED':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getTotalAmount = () => {
    return fines.reduce((total, fine) => total + fine.amount, 0);
  };

  const getPendingAmount = () => {
    return fines
      .filter((fine) => fine.status === 'PENDING')
      .reduce((total, fine) => total + fine.amount, 0);
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (session?.user?.role !== 'DRIVER') {
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Fines</h1>
        <p className="text-gray-600">View and manage your traffic fines</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fines</CardTitle>
            <Badge variant="secondary">{fines.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fines.length}</div>
            <p className="text-xs text-muted-foreground">Total fines issued</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <Badge variant="default">${getTotalAmount()}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getTotalAmount()}</div>
            <p className="text-xs text-muted-foreground">Total amount due</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Amount
            </CardTitle>
            <Badge variant="destructive">${getPendingAmount()}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getPendingAmount()}</div>
            <p className="text-xs text-muted-foreground">
              Amount still pending
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="search">Search Fines</Label>
              <Input
                id="search"
                placeholder="Search by violation type, location, or officer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="status-filter">Filter by Status</Label>
              <select
                id="status-filter"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="DISPUTED">Disputed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fines List */}
      <Card>
        <CardHeader>
          <CardTitle>Fines ({filteredFines.length})</CardTitle>
          <CardDescription>
            Your traffic violation fines and their current status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredFines.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {fines.length === 0
                ? 'No fines found'
                : 'No fines match your search criteria'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFines.map((fine) => (
                <div key={fine.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-medium text-lg">
                        {fine.violationType}
                      </h3>
                      <Badge variant={getStatusBadgeVariant(fine.status)}>
                        {fine.status}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-red-600">
                        ${fine.amount.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-600">
                        <strong>Location:</strong>{' '}
                        {fine.locationAddress || 'Not specified'}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>Officer:</strong> {fine.officerName}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">
                        <strong>Issued:</strong>{' '}
                        {new Date(fine.issuedAt).toLocaleDateString()}
                      </p>
                      {fine.paidAt && (
                        <p className="text-sm text-gray-600">
                          <strong>Paid:</strong>{' '}
                          {new Date(fine.paidAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>

                  {fine.notes && (
                    <p className="text-gray-600 mb-3 text-sm">
                      <strong>Notes:</strong> {fine.notes}
                    </p>
                  )}

                  <div className="flex items-center justify-end space-x-2">
                    {fine.status === 'PENDING' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => disputeFine(fine.id)}
                        >
                          Dispute Fine
                        </Button>
                        <Button size="sm" onClick={() => payFine(fine.id)}>
                          Pay Fine
                        </Button>
                      </>
                    )}
                    {fine.status === 'DISPUTED' && (
                      <Badge variant="secondary">Under Review</Badge>
                    )}
                    {fine.status === 'PAID' && (
                      <Badge variant="default">Payment Confirmed</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
