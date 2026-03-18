export interface RouteConfig {
  path: string;
  target: string;
  auth?: 'required' | 'optional' | 'none';
  roles?: string[];
  rateLimit?: {
    windowMs: number;
    max: number;
  };
}

export const routes: RouteConfig[] = [
  // Auth Service
  {
    path: '/api/auth',
    target: process.env.AUTH_SERVICE_URL!,
    auth: 'none',
  },
  {
    path: '/api/users',
    target: process.env.AUTH_SERVICE_URL!,
    auth: 'required',
  },
  
  // Products Service
  {
    path: '/api/products',
    target: process.env.PRODUCTS_SERVICE_URL!,
    auth: 'optional',
  },
  {
    path: '/api/categories',
    target: process.env.PRODUCTS_SERVICE_URL!,
    auth: 'none',
  },
  
  // Cart Service
  {
    path: '/api/cart',
    target: process.env.CART_SERVICE_URL!,
    auth: 'required',
  },
  
  // Inventory Service
  {
    path: '/api/inventory',
    target: process.env.INVENTORY_SERVICE_URL!,
    auth: 'required',
    roles: ['Vendor', 'Admin'],
  },
  
  // Orders Service
  {
    path: '/api/orders',
    target: process.env.ORDERS_SERVICE_URL!,
    auth: 'required',
  },
  
  // Payments Service
  {
    path: '/api/payments',
    target: process.env.PAYMENTS_SERVICE_URL!,
    auth: 'required',
  },
  {
    path: '/api/webhooks',
    target: process.env.PAYMENTS_SERVICE_URL!,
    auth: 'none',
    rateLimit: {
      windowMs: 60000,
      max: 100,
    },
  },
  
  // Search Service
  {
    path: '/api/search',
    target: process.env.SEARCH_SERVICE_URL!,
    auth: 'none',
  },

  // Blog Comments
  {
    path: '/api/comments',
    target: process.env.PRODUCTS_SERVICE_URL!,
    auth: 'none',
  },
  
  // Notifications Service
  {
    path: '/api/notifications',
    target: process.env.NOTIFICATIONS_SERVICE_URL!,
    auth: 'required',
  },
];
