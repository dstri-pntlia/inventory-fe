'use client';

import { Product } from '@/types/product';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ProductFormProps {
  data: Product;
  setData: (data: Product) => void;
  isEdit?: boolean;
}

export default function ProductForm({ data, setData, isEdit = false }: ProductFormProps) {
  const fields = [
    { label: 'Product Code', key: 'productCode' },
    { label: 'Product Name', key: 'productName' },
    { label: 'Product Line', key: 'productLine' },
    { label: 'Product Scale', key: 'productScale' },
    { label: 'Product Vendor', key: 'productVendor' },
    { label: 'Product Description', key: 'productDescription' },
    { label: 'Quantity in Stock', key: 'quantityInStock', type: 'number' },
    { label: 'Buy Price', key: 'buyPrice', type: 'number' },
    { label: 'MSRP', key: 'MSRP', type: 'number' },
  ];

  return (
    <div className="grid gap-4 py-4">
      {fields.map(({ label, key, type }) => (
        <div key={key} className="grid grid-cols-4 items-center gap-4">
          <Label className="text-right">{label}</Label>
          <Input
            className="col-span-3"
            type={type || 'text'}
            value={data[key as keyof Product] as any}
            disabled={isEdit && key === 'productCode'}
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
