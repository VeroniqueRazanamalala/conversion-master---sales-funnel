export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cost?: number;
  category: string;
  image: string;
  stock?: number;
  sold?: number;
  featured?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id?: string;
  items: CartItem[];
  total: number;
  customerEmail?: string;
  customerName?: string;
  paymentMethod: string;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: any;
}

export interface Expense {
  id?: string;
  description: string;
  amount: number;
  category: string;
  date: any;
}
