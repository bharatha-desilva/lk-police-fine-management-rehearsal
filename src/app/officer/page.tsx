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
  Shield,
  Search,
  Plus,
  Calendar,
  DollarSign,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Download,
  User,
  Car,
  Camera,
} from 'lucide-react';
import IssueFineForm from '@/components/officer/issue-fine-form';

interface Fine {
  id: string;
  amount: number;
  status: string;
  issuedAt: string;
  locationAddress: string;
  notes: string;
  driver: {
    name: string;
    email: string;
    licenseNumber: string;
  };
  violationType: {
    name: string;
    description: string;
  };
}

interface ViolationType {
  id: string;
  name: string;
  description: string;
  fineAmount: number;
  category: string;
  severityLevel: string;
}

export default function OfficerPortalPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [fines, setFines] = useState<Fine[]>([]);
  const [violationTypes, setViolationTypes] = useState<ViolationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  // Check if user is an officer
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    } else if (
      status === 'authenticated' &&
      session?.user?.role !== 'OFFICER'
    ) {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  // Fetch officer's fines and violation types
  useEffect(() => {
    if (session?.user?.id) {
      fetchOfficerData();
    }
  }, [session?.user?.id]);

  const fetchOfficerData = async () => {
    try {
      setLoading(true);
      const [finesResponse, violationTypesResponse] = await Promise.all([
        fetch('/api/officer/fines'),
        fetch('/api/violation-types'),
      ]);

      const finesData = await finesResponse.json();
      const violationTypesData = await violationTypesResponse.json();

      if (finesData.success) {
        setFines(finesData.fines);
      }

      if (violationTypesData.success) {
        setViolationTypes(violationTypesData.violationTypes);
      }
    } catch (error) {
      console.error('Error fetching officer data:', error);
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
      fine.driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.driver.licenseNumber
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      fine.violationType.name.toLowerCase().includes(searchTerm.toLowerCase());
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

  if (session?.user?.role !== 'OFFICER') {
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
                <Shield className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Officer Portal
                  </h1>
                  <p className="text-gray-600">
                    Issue and manage traffic fines
                  </p>
                </div>
              </div>
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => router.push('/officer/profile')}
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Button>
                <IssueFineForm onFineIssued={fetchOfficerData} />
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total Fines Issued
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
                      placeholder="Search by driver name, license number, or violation type..."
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
                  <CardTitle>Issued Fines</CardTitle>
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
                  ) : (
                    <IssueFineForm onFineIssued={fetchOfficerData} />
                  )}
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

                            {/* Driver Information */}
                            <div className="bg-blue-50 p-3 rounded-md mb-3">
                              <div className="flex items-center space-x-2 mb-2">
                                <Car className="h-4 w-4 text-blue-600" />
                                <span className="font-medium text-blue-900">
                                  Driver Information
                                </span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                                <div>
                                  <span className="text-gray-600">Name:</span>
                                  <span className="ml-1 font-medium">
                                    {fine.driver.name}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    License:
                                  </span>
                                  <span className="ml-1 font-medium">
                                    {fine.driver.licenseNumber}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-600">Email:</span>
                                  <span className="ml-1 font-medium">
                                    {fine.driver.email}
                                  </span>
                                </div>
                              </div>
                            </div>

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
                          </div>
                          <div className="ml-4 flex flex-col space-y-2">
                            <Button size="sm" variant="outline">
                              View Details
                            </Button>
                            <Button size="sm" variant="outline">
                              <Camera className="h-3 w-3 mr-1" />
                              Add Evidence
                            </Button>
                            <Button size="sm" variant="outline">
                              Add Note
                            </Button>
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
