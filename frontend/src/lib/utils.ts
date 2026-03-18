import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency: string = 'KES'): string {
  return `${currency} ${price.toFixed(2)}`;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-KE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getProductName(product: any, language: 'en' | 'sw' | 'zh'): string {
  return product[`name_${language}`] || product.name_en;
}

export function getProductDescription(product: any, language: 'en' | 'sw' | 'zh'): string {
  return product[`description_${language}`] || product.description_en;
}
