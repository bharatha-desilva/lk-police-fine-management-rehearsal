// Extended NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: string;
    };
    accessToken?: string;
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string;
    id?: string;
    accessToken?: string;
  }
}

// Database model types
export interface User {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: Date | null;
  image: string | null;
  role: string;
  licenseNumber: string | null;
  badgeNumber: string | null;
  station: string | null;
  phoneNumber: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ViolationType {
  id: string;
  name: string;
  description: string | null;
  fineAmount: number;
  category: string | null;
  severityLevel: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Fine {
  id: string;
  driverId: string;
  officerId: string;
  violationTypeId: string;
  amount: number;
  locationLat: number | null;
  locationLng: number | null;
  locationAddress: string | null;
  status: string;
  notes: string | null;
  evidencePhotos: string[];
  issuedAt: Date;
  paidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  driver: User;
  officer: User;
  violationType: ViolationType;
  fineNotes: FineNote[];
}

export interface FineNote {
  id: string;
  fineId: string;
  officerId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  officer: User;
}

// API response types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form types
export interface UserRegistrationForm {
  name: string;
  email: string;
  licenseNumber: string;
  phoneNumber: string;
}

export interface OfficerRegistrationForm {
  name: string;
  email: string;
  badgeNumber: string;
  station: string;
  phoneNumber: string;
}

export interface FineCreationForm {
  driverId: string;
  violationTypeId: string;
  amount: number;
  locationLat?: number;
  locationLng?: number;
  locationAddress: string;
  notes?: string;
  evidencePhotos?: string[];
}

export interface FineUpdateForm {
  status: string;
  notes?: string;
}

export interface FineSearchParams {
  query?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// Component prop types
export interface DashboardStats {
  totalFines: number;
  pendingFines: number;
  paidFines: number;
  totalAmount: number;
  pendingAmount: number;
}

export interface NavigationItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
}
