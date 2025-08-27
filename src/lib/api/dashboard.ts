import { api } from '@/lib/api';
import { Sales, TopProduct, Summary, RecentOrder, LowStock} from '@/types/dashboard';

export const getSales = async (year: number = 2003): Promise<Sales[]> => {
  const res = await api.get(`/sales-by-month?year=${year}`);
  return res.data.data;
};


export const getTopProducts = async (limit: number = 5): Promise<TopProduct[]> => {
  const res = await api.get(`/top-products?limit=${limit}`);
  return res.data.data;
};

export const getSummary = async (): Promise<Summary> => {
  const { data } = await api.get('/summary');
  return data.data;
};

export const getLowStock = async (limit: number = 5): Promise<LowStock[]> => {
  const res = await api.get(`/low-stock?limit=${limit}`);
  return res.data.data;
};

export const getRecentOrders= async (limit: number = 5): Promise<RecentOrder[]> => {
  const res = await api.get(`recent-orders?limit=${limit}`);
  return res.data.data;
};