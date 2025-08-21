'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface RoleSelectorProps {
  onRoleSelect: (role: string) => void;
}

export function RoleSelector({ onRoleSelect }: RoleSelectorProps) {
  const { data: session } = useSession();
  const [selectedRole, setSelectedRole] = useState<string>('');

  const roles = [
    {
      id: 'DRIVER',
      name: 'Driver',
      description: 'I am a driver who may receive traffic fines',
      icon: '🚗',
    },
    {
      id: 'OFFICER',
      name: 'Police Officer',
      description: 'I am a police officer who issues traffic fines',
      icon: '👮',
    },
    {
      id: 'ADMIN',
      name: 'Administrator',
      description: 'I am an administrator with full system access',
      icon: '⚙️',
    },
  ];

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    onRoleSelect(role);
  };

  const handleSignOut = () => {
    signOut({ callbackUrl: '/signin' });
  };

  if (!session?.user) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
            {session.user.image ? (
              <img
                className="h-12 w-12 rounded-full"
                src={session.user.image}
                alt={session.user.name || 'User'}
              />
            ) : (
              <span className="text-2xl">👤</span>
            )}
          </div>
          <CardTitle className="mt-4">Welcome, {session.user.name}!</CardTitle>
          <CardDescription>Please select your role to continue</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {roles.map((role) => (
            <Button
              key={role.id}
              variant={selectedRole === role.id ? 'default' : 'outline'}
              className="w-full justify-start h-auto p-4"
              onClick={() => handleRoleSelect(role.id)}
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{role.icon}</span>
                <div className="text-left">
                  <div className="font-medium">{role.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {role.description}
                  </div>
                </div>
              </div>
            </Button>
          ))}

          <div className="pt-4 border-t">
            <Button variant="ghost" className="w-full" onClick={handleSignOut}>
              Sign out and use different account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
