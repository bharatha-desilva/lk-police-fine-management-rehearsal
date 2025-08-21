'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { RoleSelector } from '@/components/auth/role-selector';

export default function RoleSelectionPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    }
  }, [status, router]);

  // Redirect if already has a role
  useEffect(() => {
    if (session?.user?.role && status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  const handleRoleSelect = async (role: string) => {
    setIsLoading(true);

    try {
      // Here you would typically make an API call to update the user's role
      // For now, we'll just redirect to dashboard
      // In a real implementation, you'd call an API endpoint like:
      // await fetch('/api/users/update-role', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ role })
      // });

      // For now, we'll just redirect
      router.push('/dashboard');
    } catch (error) {
      console.error('Error updating role:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'loading' || isLoading) {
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
    return null;
  }

  return <RoleSelector onRoleSelect={handleRoleSelect} />;
}
