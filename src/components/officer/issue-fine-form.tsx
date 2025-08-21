'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Car,
  User,
  FileText,
  MapPin,
  DollarSign,
  Camera,
  Plus,
  X,
} from 'lucide-react';

interface ViolationType {
  id: string;
  name: string;
  description: string;
  fineAmount: number;
  category: string;
  severityLevel: string;
}

interface Driver {
  id: string;
  name: string;
  email: string;
  licenseNumber: string;
}

interface IssueFineFormProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onFineIssued?: () => void;
}

export default function IssueFineForm({
  open,
  onOpenChange,
  onFineIssued,
}: IssueFineFormProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  // Use external state if provided, otherwise use internal state
  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;
  const [loading, setLoading] = useState(false);
  const [violationTypes, setViolationTypes] = useState<ViolationType[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [formData, setFormData] = useState({
    driverId: '',
    violationTypeId: '',
    locationAddress: '',
    locationLat: '',
    locationLng: '',
    notes: '',
    amount: '',
  });

  useEffect(() => {
    fetchViolationTypes();
    fetchDrivers();
  }, []);

  const fetchViolationTypes = async () => {
    try {
      const response = await fetch('/api/violation-types');
      const data = await response.json();
      if (data.success) {
        setViolationTypes(data.violationTypes);
      }
    } catch (error) {
      console.error('Error fetching violation types:', error);
    }
  };

  const fetchDrivers = async (search?: string) => {
    try {
      const url = search
        ? `/api/officer/drivers?search=${encodeURIComponent(search)}`
        : '/api/officer/drivers';
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setDrivers(data.drivers);
      }
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Auto-fill amount when violation type is selected
    if (field === 'violationTypeId') {
      const violationType = violationTypes.find((vt) => vt.id === value);
      if (violationType) {
        setFormData((prev) => ({
          ...prev,
          amount: violationType.fineAmount.toString(),
        }));
      }
    }
  };

  const handleDriverSearch = (search: string) => {
    setSearchTerm(search);
    setSelectedDriver(null);
    // Fetch drivers based on search term
    if (search.length >= 2) {
      fetchDrivers(search);
    } else if (search.length === 0) {
      fetchDrivers();
    }
  };

  const handleSelectDriver = (driver: Driver) => {
    setSelectedDriver(driver);
    setFormData((prev) => ({
      ...prev,
      driverId: driver.id,
    }));
    setSearchTerm('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.driverId || !formData.violationTypeId || !formData.amount) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/officer/fines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          locationLat: formData.locationLat
            ? parseFloat(formData.locationLat)
            : null,
          locationLng: formData.locationLng
            ? parseFloat(formData.locationLng)
            : null,
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert('Fine issued successfully!');
        setIsOpen(false);
        resetForm();
        onFineIssued?.();
      } else {
        alert('Failed to issue fine: ' + data.message);
      }
    } catch (error) {
      console.error('Error issuing fine:', error);
      alert('Error issuing fine');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      driverId: '',
      violationTypeId: '',
      locationAddress: '',
      locationLat: '',
      locationLng: '',
      notes: '',
      amount: '',
    });
    setSelectedDriver(null);
    setSearchTerm('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Issue Traffic Fine</DialogTitle>
          <DialogDescription>
            Fill in the details below to issue a new traffic fine
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Driver Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Driver Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="driver-search">Search Driver</Label>
                <div className="relative">
                  <Input
                    id="driver-search"
                    placeholder="Search by name, license number, or email..."
                    value={searchTerm}
                    onChange={(e) => handleDriverSearch(e.target.value)}
                    className="pr-10"
                  />
                  {selectedDriver && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="absolute right-2 top-1"
                      onClick={() => {
                        setSelectedDriver(null);
                        setFormData((prev) => ({ ...prev, driverId: '' }));
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>

                {searchTerm && !selectedDriver && (
                  <div className="mt-2 max-h-40 overflow-y-auto border rounded-md">
                    {drivers.map((driver) => (
                      <div
                        key={driver.id}
                        className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                        onClick={() => handleSelectDriver(driver)}
                      >
                        <div className="font-medium">{driver.name}</div>
                        <div className="text-sm text-gray-600">
                          License: {driver.licenseNumber} | Email:{' '}
                          {driver.email}
                        </div>
                      </div>
                    ))}
                    {drivers.length === 0 && (
                      <div className="p-3 text-gray-500">No drivers found</div>
                    )}
                  </div>
                )}

                {selectedDriver && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-md">
                    <div className="font-medium text-blue-900">
                      {selectedDriver.name}
                    </div>
                    <div className="text-sm text-blue-700">
                      License: {selectedDriver.licenseNumber} | Email:{' '}
                      {selectedDriver.email}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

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
                <Label htmlFor="violation-type">Violation Type *</Label>
                <Select
                  value={formData.violationTypeId}
                  onValueChange={(value) =>
                    handleInputChange('violationTypeId', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select violation type" />
                  </SelectTrigger>
                  <SelectContent>
                    {violationTypes.map((violationType) => (
                      <SelectItem
                        key={violationType.id}
                        value={violationType.id}
                      >
                        <div>
                          <div className="font-medium">
                            {violationType.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {violationType.description} -{' '}
                            {violationType.fineAmount} LKR
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="amount">Fine Amount (LKR) *</Label>
                <Input
                  id="amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', e.target.value)}
                  placeholder="Enter fine amount"
                  min="0"
                  step="0.01"
                />
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Location Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="location-address">Location Address</Label>
                <Input
                  id="location-address"
                  value={formData.locationAddress}
                  onChange={(e) =>
                    handleInputChange('locationAddress', e.target.value)
                  }
                  placeholder="Enter location address"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location-lat">Latitude</Label>
                  <Input
                    id="location-lat"
                    type="number"
                    value={formData.locationLat}
                    onChange={(e) =>
                      handleInputChange('locationLat', e.target.value)
                    }
                    placeholder="Latitude"
                    step="any"
                  />
                </div>
                <div>
                  <Label htmlFor="location-lng">Longitude</Label>
                  <Input
                    id="location-lng"
                    type="number"
                    value={formData.locationLng}
                    onChange={(e) =>
                      handleInputChange('locationLng', e.target.value)
                    }
                    placeholder="Longitude"
                    step="any"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Camera className="h-5 w-5" />
                <span>Additional Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Add any additional notes about the violation..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Issuing...' : 'Issue Fine'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
