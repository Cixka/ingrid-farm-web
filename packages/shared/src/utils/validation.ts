import { z } from 'zod';

// Email validation
export const emailSchema = z.string().email();

export function validateEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

// Kenyan phone number validation (+254...)
export const kenyanPhoneSchema = z
  .string()
  .regex(/^\+254[17]\d{8}$/, 'Phone must be valid Kenyan format (+254...)');

export function validateKenyanPhone(phone: string): boolean {
  return kenyanPhoneSchema.safeParse(phone).success;
}

export function formatKenyanPhone(phone: string): string {
  // Remove spaces and dashes
  let cleaned = phone.replace(/[\s-]/g, '');
  
  // If starts with 0, replace with +254
  if (cleaned.startsWith('0')) {
    cleaned = '+254' + cleaned.substring(1);
  }
  
  // If starts with 254, add +
  if (cleaned.startsWith('254')) {
    cleaned = '+' + cleaned;
  }
  
  return cleaned;
}

// Password validation
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[a-z]/, 'Password must contain lowercase letter')
  .regex(/[A-Z]/, 'Password must contain uppercase letter')
  .regex(/[0-9]/, 'Password must contain number')
  .regex(/[^a-zA-Z0-9]/, 'Password must contain special character');

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const result = passwordSchema.safeParse(password);
  if (result.success) {
    return { valid: true, errors: [] };
  }
  return {
    valid: false,
    errors: result.error.errors.map((e) => e.message),
  };
}

// Address validation
export const addressSchema = z.object({
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  county: z.string().min(1, 'County is required'),
  postal_code: z.string().optional(),
  country: z.string().min(1, 'Country is required'),
  phone: kenyanPhoneSchema,
});

export function validateAddress(address: any): { valid: boolean; errors: Record<string, string> } {
  const result = addressSchema.safeParse(address);
  if (result.success) {
    return { valid: true, errors: {} };
  }
  
  const errors: Record<string, string> = {};
  result.error.errors.forEach((e) => {
    if (e.path.length > 0) {
      errors[e.path[0].toString()] = e.message;
    }
  });
  
  return { valid: false, errors };
}

// Price validation
export function validatePrice(price: number): boolean {
  return price > 0 && Number.isFinite(price) && /^\d+(\.\d{1,2})?$/.test(price.toString());
}

// SKU validation
export const skuSchema = z.string().min(1).max(50).regex(/^[A-Z0-9-]+$/);

export function validateSKU(sku: string): boolean {
  return skuSchema.safeParse(sku).success;
}
