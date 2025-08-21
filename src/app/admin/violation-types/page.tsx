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

interface ViolationType {
  id: string;
  name: string;
  description: string | null;
  fineAmount: number;
  category: string | null;
  severityLevel: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminViolationTypesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [violationTypes, setViolationTypes] = useState<ViolationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Check if user is admin
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    } else if (status === 'authenticated' && session?.user?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  // Fetch violation types
  useEffect(() => {
    if (session?.user?.role === 'ADMIN') {
      fetchViolationTypes();
    }
  }, [session]);

  const fetchViolationTypes = async () => {
    try {
      const response = await fetch('/api/violation-types');
      if (response.ok) {
        const data = await response.json();
        setViolationTypes(data.violationTypes || []);
      }
    } catch (error) {
      console.error('Error fetching violation types:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateViolationType = async (
    id: string,
    updates: Partial<ViolationType>
  ) => {
    try {
      const response = await fetch(`/api/violation-types/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        setViolationTypes(
          violationTypes.map((vt) =>
            vt.id === id ? { ...vt, ...updates } : vt
          )
        );
      }
    } catch (error) {
      console.error('Error updating violation type:', error);
    }
  };

  const deleteViolationType = async (id: string) => {
    if (!confirm('Are you sure you want to delete this violation type?')) {
      return;
    }

    try {
      const response = await fetch(`/api/violation-types/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setViolationTypes(violationTypes.filter((vt) => vt.id !== id));
      }
    } catch (error) {
      console.error('Error deleting violation type:', error);
    }
  };

  const addViolationType = async (formData: FormData) => {
    try {
      const response = await fetch('/api/violation-types', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.get('name'),
          description: formData.get('description'),
          fineAmount: parseFloat(formData.get('fineAmount') as string),
          category: formData.get('category'),
          severityLevel: formData.get('severityLevel'),
        }),
      });

      if (response.ok) {
        const newViolationType = await response.json();
        setViolationTypes([...violationTypes, newViolationType.data]);
        setShowAddForm(false);
      }
    } catch (error) {
      console.error('Error adding violation type:', error);
    }
  };

  // Filter violation types
  const filteredViolationTypes = violationTypes.filter((vt) => {
    const matchesSearch =
      vt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vt.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vt.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      filterCategory === 'all' || vt.category === filterCategory;
    const matchesSeverity =
      filterSeverity === 'all' || vt.severityLevel === filterSeverity;

    return matchesSearch && matchesCategory && matchesSeverity;
  });

  const getSeverityBadgeVariant = (severity: string) => {
    switch (severity) {
      case 'HIGH':
        return 'destructive';
      case 'MEDIUM':
        return 'default';
      case 'LOW':
        return 'secondary';
      default:
        return 'outline';
    }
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

  if (session?.user?.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Violation Types Management</h1>
        <p className="text-gray-600">
          Manage traffic violation types and fine amounts
        </p>
      </div>

      {/* Add New Violation Type */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Add New Violation Type</CardTitle>
            <Button
              variant="outline"
              onClick={() => setShowAddForm(!showAddForm)}
            >
              {showAddForm ? 'Cancel' : 'Add New'}
            </Button>
          </div>
        </CardHeader>
        {showAddForm && (
          <CardContent>
            <form action={addViolationType} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Violation Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Speeding"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="fineAmount">Fine Amount ($)</Label>
                  <Input
                    id="fineAmount"
                    name="fineAmount"
                    type="number"
                    step="0.01"
                    placeholder="100.00"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  name="description"
                  placeholder="Brief description of the violation"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    name="category"
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Category</option>
                    <option value="Traffic">Traffic</option>
                    <option value="Parking">Parking</option>
                    <option value="Safety">Safety</option>
                    <option value="Documentation">Documentation</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="severityLevel">Severity Level</Label>
                  <select
                    id="severityLevel"
                    name="severityLevel"
                    className="w-full p-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="">Select Severity</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button type="submit" className="w-full">
                    Add Violation Type
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        )}
      </Card>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="search">Search Violations</Label>
              <Input
                id="search"
                placeholder="Search by name, description, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="category-filter">Filter by Category</Label>
              <select
                id="category-filter"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="Traffic">Traffic</option>
                <option value="Parking">Parking</option>
                <option value="Safety">Safety</option>
                <option value="Documentation">Documentation</option>
              </select>
            </div>
            <div>
              <Label htmlFor="severity-filter">Filter by Severity</Label>
              <select
                id="severity-filter"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
              >
                <option value="all">All Severities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Violation Types List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Violation Types ({filteredViolationTypes.length})
          </CardTitle>
          <CardDescription>
            Manage violation types and their associated fines
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredViolationTypes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No violation types found matching your criteria
            </div>
          ) : (
            <div className="space-y-4">
              {filteredViolationTypes.map((violationType) => (
                <div key={violationType.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-medium text-lg">
                        {violationType.name}
                      </h3>
                      <Badge
                        variant={getSeverityBadgeVariant(
                          violationType.severityLevel
                        )}
                      >
                        {violationType.severityLevel}
                      </Badge>
                      {violationType.category && (
                        <Badge variant="outline">
                          {violationType.category}
                        </Badge>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">
                        ${violationType.fineAmount.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {violationType.description && (
                    <p className="text-gray-600 mb-3">
                      {violationType.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`active-${violationType.id}`}
                        checked={violationType.isActive}
                        onChange={(e) =>
                          updateViolationType(violationType.id, {
                            isActive: e.target.checked,
                          })
                        }
                        className="rounded"
                      />
                      <Label htmlFor={`active-${violationType.id}`}>
                        Active
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newAmount = prompt(
                            'Enter new fine amount:',
                            violationType.fineAmount.toString()
                          );
                          if (newAmount && !isNaN(parseFloat(newAmount))) {
                            updateViolationType(violationType.id, {
                              fineAmount: parseFloat(newAmount),
                            });
                          }
                        }}
                      >
                        Edit Amount
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteViolationType(violationType.id)}
                      >
                        Delete
                      </Button>
                    </div>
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
