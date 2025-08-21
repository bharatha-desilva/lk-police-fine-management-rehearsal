'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Shield,
  Car,
  Users,
  DollarSign,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;

    if (!session) {
      router.push('/');
    }

    // Check for URL parameters (like redirect messages)
    const urlParams = new URLSearchParams(window.location.search);
    const redirectMessage = urlParams.get('message');
    if (redirectMessage) {
      setMessage(redirectMessage);
      // Clear the URL parameter
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) {
    return null; // Will redirect to sign in
  }

  const getUserRoleDisplay = (role: string) => {
    switch (role) {
      case 'DRIVER':
        return 'Driver';
      case 'OFFICER':
        return 'Police Officer';
      case 'ADMIN':
        return 'Administrator';
      default:
        return 'User';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'DRIVER':
        return <Car className="h-6 w-6 text-green-600" />;
      case 'OFFICER':
        return <Shield className="h-6 w-6 text-blue-600" />;
      case 'ADMIN':
        return <Users className="h-6 w-6 text-purple-600" />;
      default:
        return <Shield className="h-6 w-6 text-gray-600" />;
    }
  };

  const getDashboardContent = () => {
    switch (session.user.role) {
      case 'DRIVER':
        return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Fines
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">
                  +1 from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Amount
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">LKR 12,500</div>
                <p className="text-xs text-muted-foreground">
                  2 fines pending payment
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Paid Fines
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1</div>
                <p className="text-xs text-muted-foreground">LKR 2,500 paid</p>
              </CardContent>
            </Card>
          </div>
        );

      case 'OFFICER':
        return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Fines Issued
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">15</div>
                <p className="text-xs text-muted-foreground">+3 this week</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Amount
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">LKR 75,000</div>
                <p className="text-xs text-muted-foreground">
                  From all issued fines
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Payment
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">
                  Awaiting payment
                </p>
              </CardContent>
            </Card>
          </div>
        );

      case 'ADMIN':
        return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Users
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">+12 this month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  System Revenue
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">LKR 2.5M</div>
                <p className="text-xs text-muted-foreground">
                  +15% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Officers
                </CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">89</div>
                <p className="text-xs text-muted-foreground">
                  Across all stations
                </p>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const getQuickActions = () => {
    switch (session.user.role) {
      case 'DRIVER':
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/fines">
              <Button className="w-full" size="lg">
                <AlertTriangle className="mr-2 h-4 w-4" />
                View My Fines
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="outline" className="w-full" size="lg">
                <Car className="mr-2 h-4 w-4" />
                Update Profile
              </Button>
            </Link>
          </div>
        );

      case 'OFFICER':
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/officer/fines">
              <Button className="w-full" size="lg">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Issue New Fine
              </Button>
            </Link>
            <Link href="/officer/reports">
              <Button variant="outline" className="w-full" size="lg">
                <Shield className="mr-2 h-4 w-4" />
                View Reports
              </Button>
            </Link>
          </div>
        );

      case 'ADMIN':
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/admin/users">
              <Button className="w-full" size="lg">
                <Users className="mr-2 h-4 w-4" />
                Manage Users
              </Button>
            </Link>
            <Link href="/admin/violation-types">
              <Button variant="outline" className="w-full" size="lg">
                <Shield className="mr-2 h-4 w-4" />
                Violation Types
              </Button>
            </Link>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              {getRoleIcon(session.user.role)}
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Welcome back, {session.user.name}!
                </h1>
                <p className="text-gray-600">
                  {getUserRoleDisplay(session.user.role)} Dashboard
                </p>
              </div>
            </div>
            {message && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
                <p className="text-blue-800">{message}</p>
              </div>
            )}
            {session?.user?.role === 'ADMIN' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4">
                <p className="text-yellow-800">
                  <strong>Admin Tools:</strong>
                </p>
                <div className="mt-2 space-y-2">
                  <p className="text-yellow-700">
                    •{' '}
                    <a
                      href="/admin/users"
                      className="underline hover:text-yellow-900"
                    >
                      Manage Users
                    </a>{' '}
                    - Change user roles and permissions
                  </p>
                  <p className="text-yellow-700">
                    •{' '}
                    <a
                      href="/test-role"
                      className="underline hover:text-yellow-900"
                    >
                      Test Role Changes
                    </a>{' '}
                    - Test role switching functionality
                  </p>
                </div>
              </div>
            )}
            {session?.user?.role === 'DRIVER' && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
                <p className="text-blue-800">
                  <strong>Driver Portal:</strong> Access your fines and
                  violations
                </p>
                <div className="mt-2 space-y-2">
                  <p className="text-blue-700">
                    •{' '}
                    <a href="/driver" className="underline hover:text-blue-900">
                      View My Fines
                    </a>{' '}
                    - Check your traffic violations and payment status
                  </p>
                </div>
              </div>
            )}
            {session?.user?.role === 'OFFICER' && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
                <p className="text-blue-800">
                  <strong>Officer Portal:</strong> Issue and manage traffic
                  fines
                </p>
                <div className="mt-2 space-y-2">
                  <p className="text-blue-700">
                    •{' '}
                    <a
                      href="/officer"
                      className="underline hover:text-blue-900"
                    >
                      Officer Dashboard
                    </a>{' '}
                    - Issue fines and manage violations
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="mb-8">{getDashboardContent()}</div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks for your role</CardDescription>
            </CardHeader>
            <CardContent>{getQuickActions()}</CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
