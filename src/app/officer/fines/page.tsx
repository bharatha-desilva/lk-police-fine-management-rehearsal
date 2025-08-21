'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Search, Filter, SortAsc, Eye, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import IssueFineForm from '@/components/officer/issue-fine-form';

interface Fine {
  id: string;
  violationType: {
    name: string;
    description: string;
    amount: number;
  };
  driver: {
    name: string;
    email: string;
    licenseNumber: string;
  };
  location: string;
  issuedAt: string;
  status: 'PENDING' | 'PAID' | 'DISPUTED' | 'CANCELLED';
  amount: number;
  notes: string;
}

export default function OfficerFinesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('issuedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showIssueFineModal, setShowIssueFineModal] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;

    if (!session || session.user.role !== 'OFFICER') {
      router.push('/signin');
      return;
    }

    fetchFines();
  }, [session, status, router]);

  const fetchFines = async () => {
    try {
      const response = await fetch('/api/officer/fines');
      if (response.ok) {
        const data = await response.json();
        setFines(data.fines || []);
      } else {
        console.error('Failed to fetch fines');
      }
    } catch (error) {
      console.error('Error fetching fines:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueFine = async () => {
    setShowIssueFineModal(false);
    await fetchFines(); // Refresh the list
  };

  const filteredAndSortedFines = fines
    .filter((fine) => {
      const matchesSearch =
        fine.driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fine.driver.licenseNumber
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        fine.violationType.name
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        fine.location.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || fine.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case 'amount':
          aValue = a.amount;
          bValue = b.amount;
          break;
        case 'driver':
          aValue = a.driver.name;
          bValue = b.driver.name;
          break;
        case 'violation':
          aValue = a.violationType.name;
          bValue = b.violationType.name;
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        default:
          aValue = new Date(a.issuedAt);
          bValue = new Date(b.issuedAt);
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'secondary';
      case 'PAID':
        return 'default';
      case 'DISPUTED':
        return 'destructive';
      case 'CANCELLED':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Pending';
      case 'PAID':
        return 'Paid';
      case 'DISPUTED':
        return 'Disputed';
      case 'CANCELLED':
        return 'Cancelled';
      default:
        return status;
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  if (!session || session.user.role !== 'OFFICER') {
    return null;
  }

  const stats = {
    total: fines.length,
    pending: fines.filter((f) => f.status === 'PENDING').length,
    paid: fines.filter((f) => f.status === 'PAID').length,
    disputed: fines.filter((f) => f.status === 'DISPUTED').length,
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Fines</h1>
          <p className="text-gray-600 mt-2">Manage all fines issued by you</p>
        </div>
        <Button onClick={() => setShowIssueFineModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Issue New Fine
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">
              {stats.total}
            </div>
            <div className="text-sm text-gray-600">Total Fines</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-600">
              {stats.pending}
            </div>
            <div className="text-sm text-gray-600">Pending</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">
              {stats.paid}
            </div>
            <div className="text-sm text-gray-600">Paid</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">
              {stats.disputed}
            </div>
            <div className="text-sm text-gray-600">Disputed</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search by driver name, license, violation, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="DISPUTED">Disputed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="issuedAt">Date</option>
                <option value="amount">Amount</option>
                <option value="driver">Driver</option>
                <option value="violation">Violation</option>
                <option value="status">Status</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                }
              >
                <SortAsc
                  className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`}
                />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fines List */}
      <div className="space-y-4">
        {filteredAndSortedFines.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-gray-500">
                {searchTerm || statusFilter !== 'all'
                  ? 'No fines match your search criteria.'
                  : 'No fines issued yet. Issue your first fine to get started.'}
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredAndSortedFines.map((fine) => (
            <Card key={fine.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {fine.violationType.name}
                      </h3>
                      <Badge variant={getStatusBadgeVariant(fine.status)}>
                        {getStatusText(fine.status)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Driver:</span>{' '}
                        {fine.driver.name}
                        <br />
                        <span className="text-xs">
                          License: {fine.driver.licenseNumber}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Location:</span>{' '}
                        {fine.location}
                      </div>
                      <div>
                        <span className="font-medium">Amount:</span> LKR{' '}
                        {fine.amount.toLocaleString()}
                        <br />
                        <span className="text-xs">
                          Issued: {new Date(fine.issuedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {fine.notes && (
                      <div className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {fine.notes}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/officer/fines/${fine.id}`)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Issue Fine Modal */}
      <IssueFineForm
        open={showIssueFineModal}
        onOpenChange={setShowIssueFineModal}
        onFineIssued={handleIssueFine}
      />
    </div>
  );
}
