import { api } from '@/lib/api';
import { Customer } from '@/types/customer';

export const getCustomers = async (): Promise<Customer[]> => {
  const res = await api.get('/customers');
  return res.data.data;
};

export const createCustomer = async (customer: Customer): Promise<void> => {
  await api.post('/customers', customer);
};

export const updateCustomer = async (number: number, customer: Customer): Promise<void> => {
  await api.put(`/customers/${number}`, customer);
};

export const deleteCustomer = async (number: number): Promise<void> => {
  await api.delete(`/customers/${number}`);
};