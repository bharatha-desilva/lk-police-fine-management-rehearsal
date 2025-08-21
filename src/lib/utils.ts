import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-LK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function generateFineId(): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `FINE-${timestamp}-${randomStr}`.toUpperCase();
}

export function validateLicenseNumber(licenseNumber: string): boolean {
  // Sri Lankan license number format: SL + 9 digits
  const licenseRegex = /^SL\d{9}$/;
  return licenseRegex.test(licenseNumber);
}

export function validateBadgeNumber(badgeNumber: string): boolean {
  // Police badge number format: PO + 9 digits
  const badgeRegex = /^PO\d{9}$/;
  return badgeRegex.test(badgeNumber);
}
