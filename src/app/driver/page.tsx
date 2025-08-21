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
import {
  Car,
  Search,
  Filter,
  Calendar,
  DollarSign,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Download,
  User,
} from 'lucide-react';

interface Fine {
  id: string;
  amount: number;
  status: string;
  violationType: {
    name: string;
    description: string;
  };
  issuedAt: string;
  locationAddress: string;
  notes: string;
  officer: {
    name: string;
    badgeNumber: string;
  };
}

export default function DriverPortalPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  // Check if user is a driver
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    } else if (status === 'authenticated' && session?.user?.role !== 'DRIVER') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  // Fetch driver's fines
  useEffect(() => {
    if (session?.user?.id) {
      fetchDriverFines();
    }
  }, [session?.user?.id]);

  const fetchDriverFines = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/driver/fines');
      const data = await response.json();

      if (data.success) {
        setFines(data.fines);
      } else {
        console.error('Failed to fetch fines:', data.message);
      }
    } catch (error) {
      console.error('Error fetching fines:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'DISPUTED':
        return 'bg-red-100 text-red-800';
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PAID':
        return <CheckCircle className="h-4 w-4" />;
      case 'PENDING':
        return <Clock className="h-4 w-4" />;
      case 'DISPUTED':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-LK', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const filteredFines = fines.filter((fine) => {
    const matchesSearch =
      fine.violationType.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      fine.locationAddress.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || fine.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedFines = [...filteredFines].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime();
      case 'amount':
        return b.amount - a.amount;
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });

  const totalFines = fines.length;
  const pendingFines = fines.filter((fine) => fine.status === 'PENDING').length;
  const totalAmount = fines.reduce((sum, fine) => sum + fine.amount, 0);
  const pendingAmount = fines
    .filter((fine) => fine.status === 'PENDING')
    .reduce((sum, fine) => sum + fine.amount, 0);

  if (status === 'loading') {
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
    return null; // Redirect handled by useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Car className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Driver Portal
                  </h1>
                  <p className="text-gray-600">
                    Manage your traffic fines and violations
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => router.push('/driver/profile')}
              >
                <User className="h-4 w-4 mr-2" />
                Profile
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total Fines
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {totalFines}
                    </p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Pending Fines
                    </p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {pendingFines}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total Amount
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalAmount)}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Pending Amount
                    </p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(pendingAmount)}
                    </p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filter */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Search & Filter</CardTitle>
              <CardDescription>
                Find specific fines or filter by status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search by violation type or location..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="status-filter">Status</Label>
                  <select
                    id="status-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="all">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="PAID">Paid</option>
                    <option value="DISPUTED">Disputed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="sort-by">Sort By</Label>
                  <select
                    id="sort-by"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="date">Date (Newest)</option>
                    <option value="amount">Amount (High to Low)</option>
                    <option value="status">Status</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fines List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Your Fines</CardTitle>
                  <CardDescription>
                    {filteredFines.length} of {totalFines} fines
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading fines...</p>
                </div>
              ) : sortedFines.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No fines found</p>
                  {searchTerm || statusFilter !== 'all' ? (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('all');
                      }}
                      className="mt-2"
                    >
                      Clear filters
                    </Button>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedFines.map((fine) => (
                    <Card
                      key={fine.id}
                      className="hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">
                                {fine.violationType.name}
                              </h3>
                              <Badge
                                className={getStatusBadgeColor(fine.status)}
                              >
                                <span className="flex items-center space-x-1">
                                  {getStatusIcon(fine.status)}
                                  <span>{fine.status}</span>
                                </span>
                              </Badge>
                            </div>
                            <p className="text-gray-600 mb-3">
                              {fine.violationType.description}
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div className="flex items-center space-x-2">
                                <DollarSign className="h-4 w-4 text-gray-400" />
                                <span className="font-medium">
                                  {formatCurrency(fine.amount)}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span>{formatDate(fine.issuedAt)}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <MapPin className="h-4 w-4 text-gray-400" />
                                <span className="truncate">
                                  {fine.locationAddress}
                                </span>
                              </div>
                            </div>
                            {fine.notes && (
                              <div className="mt-3 p-3 bg-gray-50 rounded-md">
                                <p className="text-sm text-gray-700">
                                  <strong>Notes:</strong> {fine.notes}
                                </p>
                              </div>
                            )}
                            <div className="mt-3 text-xs text-gray-500">
                              Issued by: {fine.officer.name} (Badge:{' '}
                              {fine.officer.badgeNumber})
                            </div>
                          </div>
                          <div className="ml-4 flex flex-col space-y-2">
                            <Button size="sm" variant="outline">
                              View Details
                            </Button>
                            {fine.status === 'PENDING' && (
                              <Button size="sm">Pay Now</Button>
                            )}
                            {fine.status === 'PENDING' && (
                              <Button size="sm" variant="outline">
                                Dispute
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
