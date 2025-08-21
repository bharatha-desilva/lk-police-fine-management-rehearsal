import { z } from 'zod';

// User validation schemas
export const userRegistrationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  licenseNumber: z.string().regex(/^SL\d{9}$/, 'License number must be in format SL123456789'),
  phoneNumber: z.string().regex(/^\+94\d{9}$/, 'Phone number must be in format +94771234567'),
});

export const officerRegistrationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  badgeNumber: z.string().regex(/^PO\d{9}$/, 'Badge number must be in format PO123456789'),
  station: z.string().min(2, 'Station must be at least 2 characters'),
  phoneNumber: z.string().regex(/^\+94\d{9}$/, 'Phone number must be in format +94771234567'),
});

// Fine validation schemas
export const fineCreationSchema = z.object({
  driverId: z.string().min(1, 'Driver is required'),
  violationTypeId: z.string().min(1, 'Violation type is required'),
  amount: z.number().positive('Amount must be positive'),
  locationLat: z.number().min(-90).max(90).optional(),
  locationLng: z.number().min(-180).max(180).optional(),
  locationAddress: z.string().min(1, 'Location address is required'),
  notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
  evidencePhotos: z.array(z.string().url()).optional(),
});

export const fineUpdateSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'DISPUTED', 'CANCELLED']),
  notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
});

// Violation type validation schemas
export const violationTypeSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  fineAmount: z.number().positive('Fine amount must be positive'),
  category: z.string().min(2, 'Category must be at least 2 characters'),
  severityLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  isActive: z.boolean(),
});

// Fine note validation schema
export const fineNoteSchema = z.object({
  content: z.string().min(1, 'Note content is required').max(1000, 'Note must be less than 1000 characters'),
});

// Search and filter schemas
export const fineSearchSchema = z.object({
  query: z.string().optional(),
  status: z.enum(['PENDING', 'PAID', 'DISPUTED', 'CANCELLED']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
});

// API response schemas
export const apiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.any().optional(),
  error: z.string().optional(),
});
