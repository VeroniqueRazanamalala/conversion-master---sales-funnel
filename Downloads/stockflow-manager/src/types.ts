export interface Product {
  id: string;
  name: string;
  category: string;
  unitPrice: number;
  costPrice: number;
  stockQuantity: number;
  minStockLevel: number;
  updatedAt?: any;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  totalAmount: number;
  customerName?: string;
  paymentMethod: string;
  date: any;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: any;
}

export interface Purchase {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  cost: number;
  supplier: string;
  date: any;
}
