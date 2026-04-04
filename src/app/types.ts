// Type definitions for the farm marketplace

export type UserRole = 'buyer' | 'farmer' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  location?: string;
  createdAt: string;
  approved?: boolean; // For farmer accounts
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  price: number;
  unit: string;
  minimumOrder: number;
  availableQuantity: number;
  farmerId: string;
  farmerName: string;
  farmerLocation: string;
  pricingTiers?: {
    quantity: number;
    price: number;
  }[];
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    farmerId: string;
  }[];
  subtotal: number;
  deliveryCost: number;
  total: number;
  shippingDetails: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
  };
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface Transaction {
  id: string;
  orderId: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: string;
  createdAt: string;
}
