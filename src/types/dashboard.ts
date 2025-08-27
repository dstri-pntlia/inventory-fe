export type Sales = {
    month: string;
    sales: number;
}

export type TopProduct ={
  name: string;
  sales: number;
}

export type Summary = {
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  lowStock: number;
}

export type LowStock = {
  productName: string;
  stock: number;
}

export type RecentOrder = {
  orderId: string;
  customer: string;
  status: string;
  amount: number;
  date: string;
}
