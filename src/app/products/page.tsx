'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Product = {
  productCode: string;
  productName: string;
  productLine: string;
  productScale: string;
  productVendor: string;
  productDescription?: string;
  quantityInStock: number;
  buyPrice: number;
  MSRP: number;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [productLineFilter, setProductLineFilter] = useState('all');
  const [newProduct, setNewProduct] = useState<Product>({
    productCode: '',
    productName: '',
    productLine: '',
    productScale: '',
    productVendor: '',
    productDescription: '',
    quantityInStock: 0,
    buyPrice: 0,
    MSRP: 0,
  });
  const [open, setOpen] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const fetchProducts = () => {
    api.get('/products')
      .then(res => {
        if (res.data.status === 0) {
          setProducts(res.data.data);
        }
      })
      .catch(err => {
        console.error('Error fetching products:', err);
      });
  };

  const handleCreate = () => {
    api.post('/products', newProduct)
      .then(res => {
        if (res.data.status === 0) {
          fetchProducts();
          setOpen(false);
          resetProductForm();
        }
      })
      .catch(err => {
        console.error('Error creating product:', err);
      });
  };

  const handleUpdate = () => {
    if (!productToEdit) return;
    api.put(`/${productToEdit.productCode}`, productToEdit)
      .then(res => {
        if (res.data.status === 0) {
          fetchProducts();
          setEditOpen(false);
          setProductToEdit(null);
        }
      })
      .catch(err => {
        console.error('Error updating product:', err);
      });
  };

  const confirmDelete = () => {
    if (!productToDelete) return;
    api.delete(`/${productToDelete.productCode}`)
      .then(res => {
        if (res.data.status === 0) {
          setProducts(prev => prev.filter(p => p.productCode !== productToDelete.productCode));
        }
        setDeleteOpen(false);
        setProductToDelete(null);
      })
      .catch(err => {
        console.error('Error deleting product:', err);
      });
  };

  const resetProductForm = () => {
    setNewProduct({
      productCode: '',
      productName: '',
      productLine: '',
      productScale: '',
      productVendor: '',
      productDescription: '',
      quantityInStock: 0,
      buyPrice: 0,
      MSRP: 0,
    });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const renderFormFields = (data: Product, setData: (d: Product) => void) => (
    <div className="grid gap-4 py-4">
      {[
        { label: 'Product Code', key: 'productCode' },
        { label: 'Product Name', key: 'productName' },
        { label: 'Product Line', key: 'productLine' },
        { label: 'Product Scale', key: 'productScale' },
        { label: 'Product Vendor', key: 'productVendor' },
        { label: 'Product Description', key: 'productDescription' },
        { label: 'Quantity in Stock', key: 'quantityInStock', type: 'number' },
        { label: 'Buy Price', key: 'buyPrice', type: 'number' },
        { label: 'MSRP', key: 'MSRP', type: 'number' },
      ].map(({ label, key, type }) => (
        <div key={key} className="grid grid-cols-4 items-center gap-4">
          <Label className="text-right">{label}</Label>
          <Input
            className="col-span-3"
            type={type || 'text'}
            value={data[key as keyof Product] as any}
            onChange={(e) =>
              setData({ ...data, [key]: type === 'number' ? Number(e.target.value) : e.target.value })
            }
          />
        </div>
      ))}
    </div>
  );

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.productVendor.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesProductLine =
      productLineFilter === 'all' || product.productLine === productLineFilter;

    return matchesSearch && matchesProductLine;
  });


  const productLines = [
    'Classic Cars',
    'Motorcycles',
    'Planes',
    'Ships',
    'Trains',
    'Trucks and Buses',
    'Vintage Cars'
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl p-4 shadow-md">
        <h1 className="text-2xl font-bold">Product Management</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-white text-blue-600 font-semibold hover:bg-gray-100 shadow">
              + Create Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg rounded-xl shadow-lg">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Create Product</DialogTitle>
            </DialogHeader>
            {renderFormFields(newProduct, setNewProduct)}
            <div className="flex justify-end">
              <Button className="bg-blue-600 text-white" onClick={handleCreate}>Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <div className="relative w-1/3">
          <Input
            className="pl-10 rounded-lg shadow"
            placeholder="🔍 Search by code, name, or vendor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-1/4">
      <Select onValueChange={(val) => setProductLineFilter(val)} value={productLineFilter}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Filter by Product Line" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          {productLines.map((line) => (
            <SelectItem key={line} value={line}>
              {line}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <Table>
          <TableCaption className="text-gray-500 p-4">A list of your products.</TableCaption>
          <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Line</TableHead>
              <TableHead>Scale</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Buy Price</TableHead>
              <TableHead className="text-right">MSRP</TableHead>
              <TableHead className="text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <TableRow
                  key={product.productCode}
                  className="hover:bg-blue-50 transition-colors"
                >
                  <TableCell>{product.productCode}</TableCell>
                  <TableCell>{product.productName}</TableCell>
                  <TableCell>{product.productLine}</TableCell>
                  <TableCell>{product.productScale}</TableCell>
                  <TableCell>{product.productVendor}</TableCell>
                  <TableCell className="text-right">{product.quantityInStock}</TableCell>
                  <TableCell className="text-right">{product.buyPrice}</TableCell>
                  <TableCell className="text-right">{product.MSRP}</TableCell>
                  <TableCell className="flex gap-2 justify-center">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="hover:bg-blue-100"
                      onClick={() => {
                        setProductToEdit(product);
                        setEditOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setProductToDelete(product);
                        setDeleteOpen(true);
                      }}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-gray-500 py-6">
                  No products found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Edit Product</DialogTitle>
          </DialogHeader>
          {productToEdit && renderFormFields(productToEdit, setProductToEdit)}
          <DialogFooter className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 text-white" onClick={handleUpdate}>Update</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600">Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600">
            Are you sure you want to delete product{" "}
            <strong>{productToDelete?.productName}</strong>?
          </p>
          <DialogFooter className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
