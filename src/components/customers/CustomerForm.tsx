'use client';

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Customer } from '@/types/customer';

interface CustomerFormProps {
  data: Customer;
  setData: (data: Customer) => void;
  isEdit?: boolean;
}

export default function CustomerForm({ data, setData, isEdit = false }: CustomerFormProps) {
  const fields = [
    { label: 'Customer Number', key: 'customerNumber', type: 'number' },
    { label: 'Customer Name', key: 'customerName' },
    { label: 'Contact Last Name', key: 'contactLastName' },
    { label: 'Contact First Name', key: 'contactFirstName' },
    { label: 'Phone', key: 'phone' },
    { label: 'Address Line 1', key: 'addressLine1' },
    { label: 'City', key: 'city' },
    { label: 'Country', key: 'country' },
  ];

  return (
    <div className="grid gap-4 py-4">
      {fields.map(({ label, key, type }) => (
        <div key={key} className="grid grid-cols-4 items-center gap-4">
          <Label className="text-right">{label}</Label>
          <Input
            className="col-span-3"
            type={type || 'text'}
            value={data[key as keyof Customer] as any}
            disabled={isEdit && key === 'customerNumber'} 
            onChange={(e) =>
              setData({
                ...data,
                [key]: type === 'number' ? Number(e.target.value) : e.target.value
              })
            }
          />
        </div>
      ))}
    </div>
  );
}
