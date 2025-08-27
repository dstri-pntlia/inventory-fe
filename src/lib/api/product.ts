import { api } from '@/lib/api';
import { Product } from '@/types/product';

export const getProducts = async (): Promise<Product[]> => {
  const res = await api.get('/products');
  return res.data.data;
};

export const createProduct = async (product: Product): Promise<void> => {
  await api.post('/products', product);
};

export const updateProduct = async (code: string, product: Product): Promise<void> => {
  await api.put(`/${code}`, product);
};

export const deleteProduct = async (code: string): Promise<void> => {
  await api.delete(`/${code}`);
};
