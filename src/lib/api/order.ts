import { api } from '@/lib/api';
import { Order } from '@/types/order';

export const getOrders = async (): Promise<Order[]> => {
  const res = await api.get('/orders');
  return res.data.data;
}

export const createOrder = async (order: Order): Promise<void> => {
    await api.post('/orders', order);
}

export const updateOrder = async (number: number, order: Order): Promise<void> => {
    await api.put(`/orders/${number}`, order);
}

export const deleteOrder = async (number: number): Promise<void> => {
    await api.delete(`/orders/${number}`);
}
