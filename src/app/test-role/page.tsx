'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Car, Users, RefreshCw } from 'lucide-react';

export default function TestRolePage() {
  const { data: session, status } = useSession();
  const [userInfo, setUserInfo] = useState<any>(null);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      setUserInfo({
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      });
    }
  }, [session]);

  const changeRole = async (newRole: string) => {
    if (!session?.user?.id) return;

    setUpdating(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/users/${session.user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(
          `Role successfully changed to ${newRole}! Refreshing page...`
        );
        // Refresh the page to update the session
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setMessage(`Error: ${data.message}`);
      }
    } catch (error) {
      console.error('Error changing role:', error);
      setMessage('Error changing role. Please try again.');
    } finally {
      setUpdating(false);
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
        return <Users className="h-6 w-6 text-gray-600" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-800';
      case 'OFFICER':
        return 'bg-blue-100 text-blue-800';
      case 'DRIVER':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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

  if (!session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            <p className="text-center text-gray-600">
              Please sign in to test role changes
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Role Change Test
          </h1>
          <p className="text-gray-600">
            Test changing user roles and see the effects
          </p>
        </div>

        {/* Current User Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {getRoleIcon(session.user.role)}
              <span>Current User Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Name</p>
                <p className="text-lg">{session.user.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-lg">{session.user.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">User ID</p>
                <p className="text-lg font-mono text-sm">{session.user.id}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Current Role
                </p>
                <Badge className={getRoleBadgeColor(session.user.role)}>
                  {session.user.role}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Role Change Buttons */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Change Role</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                onClick={() => changeRole('DRIVER')}
                disabled={updating || session.user.role === 'DRIVER'}
                className="flex items-center space-x-2"
              >
                <Car className="h-4 w-4" />
                <span>Become Driver</span>
              </Button>

              <Button
                onClick={() => changeRole('OFFICER')}
                disabled={updating || session.user.role === 'OFFICER'}
                className="flex items-center space-x-2"
              >
                <Shield className="h-4 w-4" />
                <span>Become Officer</span>
              </Button>

              <Button
                onClick={() => changeRole('ADMIN')}
                disabled={updating || session.user.role === 'ADMIN'}
                className="flex items-center space-x-2"
              >
                <Users className="h-4 w-4" />
                <span>Become Admin</span>
              </Button>
            </div>

            {updating && (
              <div className="mt-4 flex items-center justify-center space-x-2 text-blue-600">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Updating role...</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Message Display */}
        {message && (
          <Card className="mb-8">
            <CardContent className="p-4">
              <p className="text-center">{message}</p>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-gray-600">
              <p>1. Click any "Become [Role]" button to change your role</p>
              <p>2. The page will automatically refresh after 2 seconds</p>
              <p>3. Check the dashboard to see role-specific features</p>
              <p>4. Try accessing different sections based on your new role</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
