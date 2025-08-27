'use client';

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Order } from '@/types/order';

interface OrderFormProps {
  data: Order;
  setData: (data: Order) => void;
  isEdit?: boolean;
}

export default function OrderForm({ data, setData, isEdit = false }: OrderFormProps) {
  const fields = [
    { label: 'Order Number', key: 'orderNumber', type: 'number' },
    { label: 'Order Date', key: 'orderDate', type: 'date' },
    { label: 'Required Date', key: 'requiredDate', type: 'date' },
    { label: 'Shipped Date', key: 'shippedDate', type: 'date' },
    { label: 'Status', key: 'status', type: 'text' },
    { label: 'Comments', key: 'comments', type: 'text' },
    { label: 'Customer Number', key: 'customerNumber', type: 'number' },
  ];

  return (
    <div className="grid gap-4 py-4">
      {fields.map(({ label, key, type }) => (
        <div key={key} className="grid grid-cols-4 items-center gap-4">
          <Label className="text-right">{label}</Label>
          <Input
            className="col-span-3"
            type={type}
            value={data[key as keyof Order] ?? ''}
            disabled={isEdit && key === 'orderNumber'}
            onChange={(e) =>
              setData({
                ...data,
                [key]: type === 'number'
                  ? Number(e.target.value)
                  : e.target.value
              })
            }
          />
        </div>
      ))}
    </div>
  );
}
