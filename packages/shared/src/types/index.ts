// Core data types for the e-commerce platform

export type UUID = string;

// User types
export enum UserRole {
  Customer = 'customer',
  Vendor = 'vendor',
  Admin = 'admin',
}

export enum Language {
  English = 'en',
  Swahili = 'sw',
  Mandarin = 'zh',
}

export interface MultilingualString {
  en: string;
  sw?: string;
  zh?: string;
}

export interface Address {
  id: UUID;
  label: string;
  street: string;
  city: string;
  county: string;
  postal_code: string;
  country: string;
  phone: string;
  is_default: boolean;
}

export interface User {
  id: UUID;
  email: string;
  phone: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  addresses: Address[];
  preferred_language: Language;
  created_at: Date;
  last_login: Date;
  is_verified: boolean;
  is_active: boolean;
}

// Product types
export enum Category {
  FarmProducts = 'farm_products',
  ChineseFood = 'chinese_food',
  Vegetables = 'vegetables',
  Fruits = 'fruits',
  Grains = 'grains',
  Spices = 'spices',
  Sauces = 'sauces',
  Noodles = 'noodles',
}

export interface Product {
  id: UUID;
  sku: string;
  name: MultilingualString;
  description: MultilingualString;
  category: Category;
  subcategory: string;
  price: number;
  currency: string;
  images: string[];
  stock_quantity: number;
  unit: string;
  weight: number;
  origin: string;
  is_featured: boolean;
  is_available: boolean;
  tags: string[];
  nutritional_info?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

// Cart types
export enum DiscountType {
  Percentage = 'percentage',
  FixedAmount = 'fixed_amount',
}

export interface Coupon {
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  min_purchase: number;
  expires_at: Date;
}

export interface CartItem {
  id: UUID;
  product_id: UUID;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  is_available: boolean;
  added_at: Date;
}

export interface Cart {
  id: UUID;
  user_id: UUID;
  items: CartItem[];
  subtotal: number;
  applied_coupon?: Coupon;
  discount: number;
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
}

// Order types
export enum OrderStatus {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Processing = 'processing',
  Shipped = 'shipped',
  Delivered = 'delivered',
  Cancelled = 'cancelled',
  Refunded = 'refunded',
}

export enum PaymentMethod {
  MPesa = 'mpesa',
  Card = 'card',
  CashOnDelivery = 'cash_on_delivery',
}

export enum PaymentStatus {
  Pending = 'pending',
  Completed = 'completed',
  Failed = 'failed',
  Refunded = 'refunded',
}

export interface OrderItem {
  product_id: UUID;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  sku: string;
}

export interface Order {
  id: UUID;
  order_number: string;
  user_id: UUID;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  delivery_fee: number;
  discount: number;
  total: number;
  currency: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  delivery_address: Address;
  delivery_instructions?: string;
  tracking_number?: string;
  created_at: Date;
  updated_at: Date;
  estimated_delivery?: Date;
}

// Inventory types
export enum ReservationStatus {
  Active = 'active',
  Released = 'released',
  Fulfilled = 'fulfilled',
}

export interface InventoryRecord {
  id: UUID;
  product_id: UUID;
  warehouse_id: UUID;
  quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  reorder_level: number;
  reorder_quantity: number;
  last_restocked: Date;
  updated_at: Date;
}

export interface StockReservation {
  id: UUID;
  product_id: UUID;
  order_id: UUID;
  quantity: number;
  reserved_at: Date;
  expires_at: Date;
  status: ReservationStatus;
}

// Payment types
export interface PaymentTransaction {
  id: UUID;
  order_id: UUID;
  transaction_ref: string;
  checkout_request_id?: string;
  amount: number;
  phone_number?: string;
  status: string;
  created_at: Date;
}

export interface PaymentResult {
  success: boolean;
  transaction_id?: UUID;
  checkout_request_id?: string;
  error?: string;
  message?: string;
  payment_url?: string;
}
