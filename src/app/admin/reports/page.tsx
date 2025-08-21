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

export default function AdminReportsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  // Check if user is admin
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    } else if (status === 'authenticated' && session?.user?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  // Mock data for reports
  const mockStats = {
    totalFines: 1250,
    totalRevenue: 187500,
    pendingFines: 45,
    paidFines: 1205,
    averageFineAmount: 150,
    topViolationType: 'Speeding',
    topViolationCount: 450,
  };

  const mockRecentFines = [
    {
      id: '1',
      driverName: 'John Doe',
      violationType: 'Speeding',
      amount: 150,
      status: 'PAID',
      date: '2024-01-15',
    },
    {
      id: '2',
      driverName: 'Jane Smith',
      violationType: 'Running Red Light',
      amount: 200,
      status: 'PENDING',
      date: '2024-01-14',
    },
    {
      id: '3',
      driverName: 'Mike Johnson',
      violationType: 'Illegal Parking',
      amount: 75,
      status: 'PAID',
      date: '2024-01-13',
    },
  ];

  const mockViolationStats = [
    { name: 'Speeding', count: 450, percentage: 36 },
    { name: 'Running Red Light', count: 300, percentage: 24 },
    { name: 'Illegal Parking', count: 250, percentage: 20 },
    { name: 'No Seat Belt', count: 150, percentage: 12 },
    { name: 'Expired License', count: 100, percentage: 8 },
  ];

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

  if (session?.user?.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Reports & Analytics</h1>
        <p className="text-gray-600">View system reports and analytics</p>
      </div>

      {/* Period Selector */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Report Period</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <Button
              variant={selectedPeriod === 'week' ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod('week')}
            >
              This Week
            </Button>
            <Button
              variant={selectedPeriod === 'month' ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod('month')}
            >
              This Month
            </Button>
            <Button
              variant={selectedPeriod === 'quarter' ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod('quarter')}
            >
              This Quarter
            </Button>
            <Button
              variant={selectedPeriod === 'year' ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod('year')}
            >
              This Year
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fines</CardTitle>
            <Badge variant="secondary">{mockStats.totalFines}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockStats.totalFines.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              +12% from last {selectedPeriod}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Badge variant="default">
              ${mockStats.totalRevenue.toLocaleString()}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${mockStats.totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              +8% from last {selectedPeriod}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Fines</CardTitle>
            <Badge variant="destructive">{mockStats.pendingFines}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.pendingFines}</div>
            <p className="text-xs text-muted-foreground">
              -5% from last {selectedPeriod}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Fine</CardTitle>
            <Badge variant="outline">${mockStats.averageFineAmount}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${mockStats.averageFineAmount}
            </div>
            <p className="text-xs text-muted-foreground">
              +3% from last {selectedPeriod}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Violation Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Violation Type Distribution</CardTitle>
            <CardDescription>
              Breakdown of fines by violation type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockViolationStats.map((violation) => (
                <div
                  key={violation.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm font-medium">
                      {violation.name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {violation.count}
                    </span>
                    <span className="text-sm text-gray-500">
                      ({violation.percentage}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Fines */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Fines</CardTitle>
            <CardDescription>Latest fines issued in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockRecentFines.map((fine) => (
                <div
                  key={fine.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{fine.driverName}</p>
                    <p className="text-sm text-gray-600">
                      {fine.violationType}
                    </p>
                    <p className="text-xs text-gray-500">{fine.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">${fine.amount}</p>
                    <Badge
                      variant={
                        fine.status === 'PAID' ? 'default' : 'destructive'
                      }
                      className="text-xs"
                    >
                      {fine.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Options */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Export Reports</CardTitle>
          <CardDescription>Download reports in various formats</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button variant="outline">📊 Export to Excel</Button>
            <Button variant="outline">📄 Export to PDF</Button>
            <Button variant="outline">📈 Export to CSV</Button>
            <Button variant="outline">📋 Generate Summary Report</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
