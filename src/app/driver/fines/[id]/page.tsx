'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  User,
  Shield,
  Camera,
  Download,
  MessageSquare,
} from 'lucide-react';

interface Fine {
  id: string;
  amount: number;
  status: string;
  issuedAt: string;
  paidAt?: string;
  locationLat?: number;
  locationLng?: number;
  locationAddress?: string;
  notes?: string;
  evidencePhotos: string[];
  violationType: {
    name: string;
    description: string;
    fineAmount: number;
    category: string;
    severityLevel: string;
  };
  officer: {
    name: string;
    badgeNumber: string;
    station?: string;
  };
  fineNotes: Array<{
    id: string;
    content: string;
    createdAt: string;
    officer: {
      name: string;
      badgeNumber: string;
    };
  }>;
}

export default function FineDetailsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [fine, setFine] = useState<Fine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if user is a driver
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    } else if (status === 'authenticated' && session?.user?.role !== 'DRIVER') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  // Fetch fine details
  useEffect(() => {
    if (session?.user?.id && params.id) {
      fetchFineDetails();
    }
  }, [session?.user?.id, params.id]);

  const fetchFineDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/driver/fines/${params.id}`);
      const data = await response.json();
      
      if (data.success) {
        setFine(data.fine);
      } else {
        setError(data.message || 'Failed to fetch fine details');
      }
    } catch (error) {
      console.error('Error fetching fine details:', error);
      setError('Failed to load fine details');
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handlePayFine = () => {
    // TODO: Implement payment integration
    alert('Payment integration coming soon!');
  };

  const handleDisputeFine = () => {
    // TODO: Implement dispute functionality
    alert('Dispute functionality coming soon!');
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-6 px-4">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading fine details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !fine) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-6 px-4">
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
            <p className="text-gray-600 mb-4">{error || 'Fine not found'}</p>
            <Button onClick={() => router.push('/driver')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Driver Portal
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-6 px-4">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => router.push('/driver')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Driver Portal
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Fine Details</h1>
              <p className="text-gray-600">Fine ID: {fine.id}</p>
            </div>
            <Badge className={getStatusBadgeColor(fine.status)}>
              <span className="flex items-center space-x-1">
                {getStatusIcon(fine.status)}
                <span>{fine.status}</span>
              </span>
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Violation Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Violation Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {fine.violationType.name}
                  </h3>
                  <p className="text-gray-600">{fine.violationType.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Category</p>
                    <p className="text-gray-900">{fine.violationType.category}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Severity</p>
                    <Badge variant="outline">{fine.violationType.severityLevel}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Location Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Location</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-900">{fine.locationAddress || 'Location not specified'}</p>
                {fine.locationLat && fine.locationLng && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-600">
                      Coordinates: {fine.locationLat}, {fine.locationLng}
                    </p>
                    {/* TODO: Add Google Maps integration */}
                    <p className="text-sm text-gray-500 mt-2">
                      Map view coming soon...
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Evidence Photos */}
            {fine.evidencePhotos.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Camera className="h-5 w-5" />
                    <span>Evidence Photos</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {fine.evidencePhotos.map((photo, index) => (
                      <div key={index} className="relative">
                        <img
                          src={photo}
                          alt={`Evidence ${index + 1}`}
                          className="w-full h-32 object-cover rounded-md"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          className="absolute top-2 right-2"
                          onClick={() => window.open(photo, '_blank')}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notes */}
            {fine.fineNotes.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Officer Notes</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {fine.fineNotes.map((note) => (
                      <div key={note.id} className="p-4 bg-gray-50 rounded-md">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium text-gray-900">
                            {note.officer.name} (Badge: {note.officer.badgeNumber})
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDate(note.createdAt)}
                          </p>
                        </div>
                        <p className="text-gray-700">{note.content}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Fine Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Fine Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="text-2xl font-bold text-gray-900">
                    {formatCurrency(fine.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Issued:</span>
                  <span className="text-gray-900">{formatDate(fine.issuedAt)}</span>
                </div>
                {fine.paidAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Paid:</span>
                    <span className="text-gray-900">{formatDate(fine.paidAt)}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Issuing Officer */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Issuing Officer</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{fine.officer.name}</p>
                    <p className="text-sm text-gray-600">Badge: {fine.officer.badgeNumber}</p>
                    {fine.officer.station && (
                      <p className="text-sm text-gray-600">{fine.officer.station}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {fine.status === 'PENDING' && (
                  <>
                    <Button className="w-full" onClick={handlePayFine}>
                      <DollarSign className="h-4 w-4 mr-2" />
                      Pay Fine
                    </Button>
                    <Button variant="outline" className="w-full" onClick={handleDisputeFine}>
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Dispute Fine
                    </Button>
                  </>
                )}
                <Button variant="outline" className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Download Receipt
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
