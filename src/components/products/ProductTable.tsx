'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pencil, Trash, PackageOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';

import ProductForm from './ProductForm';
import { Product } from '@/types/product';
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/lib/api/product';

const productLines = [
  'Classic Cars',
  'Motorcycles',
  'Planes',
  'Ships',
  'Trains',
  'Trucks and Buses',
  'Vintage Cars',
];

type SortKey = keyof Pick<
  Product,
  | 'productCode'
  | 'productName'
  | 'productLine'
  | 'productScale'
  | 'productVendor'
  | 'quantityInStock'
  | 'buyPrice'
  | 'MSRP'
>;

export default function ProductTable() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [productLineFilter, setProductLineFilter] = useState('all');

  const [modal, setModal] = useState({ create: false, edit: false, delete: false });

  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // sorting
  const [sortKey, setSortKey] = useState<SortKey>('productCode');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // submit states
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // undo delete
  const [lastDeleted, setLastDeleted] = useState<Product | null>(null);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (e) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Reset product data
  const resetProduct = () =>
    setCurrentProduct({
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

  // Handlers
  const handleCreate = async () => {
    if (!currentProduct) return;
    setIsCreating(true);
    try {
      await createProduct(currentProduct);
      toast.success('Product created', { description: `${currentProduct.productName} has been created.` });
      fetchProducts();
      setModal({ ...modal, create: false });
      resetProduct();
    } catch (error) {
      toast.error('Failed to create product');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async () => {
    if (!currentProduct) return;
    setIsUpdating(true);
    try {
      await updateProduct(currentProduct.productCode, currentProduct);
      toast.success('Product updated', { description: `${currentProduct.productName} has been updated.` });
      fetchProducts();
      setModal({ ...modal, edit: false });
    } catch (error) {
      toast.error('Failed to update product');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!currentProduct) return;
    setIsDeleting(true);
    try {
      const toDelete = currentProduct;
      await deleteProduct(toDelete.productCode);
      setLastDeleted(toDelete);

      toast.success('Product deleted', {
        description: `${toDelete.productName} was deleted.`,
        action: {
          label: 'Undo',
          onClick: async () => {
            try {
              await createProduct(toDelete);
              toast.success('Deletion undone', { description: `${toDelete.productName} restored.` });
              fetchProducts();
            } catch {
              toast.error('Failed to undo delete');
            }
          },
        },
      });

      fetchProducts();
      setModal({ ...modal, delete: false });
    } catch (error) {
      toast.error('Failed to delete product');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter + Sort + Paginate
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.productCode.toLowerCase().includes(q) ||
        p.productName.toLowerCase().includes(q) ||
        p.productVendor.toLowerCase().includes(q);
      const matchesLine = productLineFilter === 'all' || p.productLine === productLineFilter;
      return matchesSearch && matchesLine;
    });
  }, [products, searchTerm, productLineFilter]);

  const sorted = useMemo(() => {
    const data = [...filtered];
    data.sort((a, b) => {
      const A = a[sortKey];
      const B = b[sortKey];
      if (typeof A === 'number' && typeof B === 'number') {
        return sortDir === 'asc' ? A - B : B - A;
      }
      const sa = String(A).toLowerCase();
      const sb = String(B).toLowerCase();
      if (sa < sb) return sortDir === 'asc' ? -1 : 1;
      if (sa > sb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / rowsPerPage));
  const current = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sorted.slice(start, start + rowsPerPage);
  }, [sorted, currentPage, rowsPerPage]);

  const setSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const SortableHead = ({
    label,
    keyName,
    className,
    alignRight,
  }: {
    label: string;
    keyName: SortKey;
    className?: string;
    alignRight?: boolean;
  }) => (
    <th
      className={`px-4 py-3 text-sm font-medium ${alignRight ? 'text-right' : 'text-left'} ${className || ''} cursor-pointer select-none`}
      onClick={() => setSort(keyName)}
      aria-sort={sortKey === keyName ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <div className="inline-flex items-center gap-1">
        <span>{label}</span>
        <span className="text-xs opacity-60">
          {sortKey === keyName ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
        </span>
      </div>
    </th>
  );

  const highlight = (text: string, q: string) => {
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-yellow-200 rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
        {text.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-2 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-xl p-4 shadow-md">
        <div>
          <h1 className="text-2xl font-bold">Product Management</h1>
          <p className="text-sm text-gray-300">Manage, filter, and edit your product catalog.</p>
        </div>

        <Dialog
          open={modal.create}
          onOpenChange={(open) => {
            setModal({ ...modal, create: open });
            if (open) resetProduct();
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-white text-blue-600 font-semibold hover:bg-gray-100 shadow">
              + Create Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg rounded-xl shadow-lg">
            <DialogHeader className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold">Create Product</DialogTitle>
            </DialogHeader>
            {currentProduct && <ProductForm data={currentProduct} setData={setCurrentProduct} />}
            <DialogFooter className="flex justify-end gap-2 mt-4">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button className="bg-blue-600 text-white" onClick={handleCreate} disabled={isCreating}>
                {isCreating ? 'Saving…' : 'Save'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 shadow-sm flex flex-wrap gap-3 items-center">
        <Input
          className="w-full sm:w-1/3"
          placeholder="🔍 Search by code, name, or vendor..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
        <Select
          onValueChange={(val) => {
            setProductLineFilter(val);
            setCurrentPage(1);
          }}
          value={productLineFilter}
        >
          <SelectTrigger className="w-full sm:w-64">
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

        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-600">Rows per page</span>
          <Select
            value={String(rowsPerPage)}
            onValueChange={(v) => {
              setRowsPerPage(Number(v));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[10, 20, 50].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <SortableHead label="Code" keyName="productCode" />
              <SortableHead label="Name" keyName="productName" />
              <SortableHead label="Line" keyName="productLine" />
              <SortableHead label="Scale" keyName="productScale" />
              <SortableHead label="Vendor" keyName="productVendor" />
              <SortableHead label="Stock" keyName="quantityInStock" className="w-28" alignRight />
              <SortableHead label="Buy Price" keyName="buyPrice" className="w-28" alignRight />
              <SortableHead label="MSRP" keyName="MSRP" className="w-28" alignRight />
              <th className="px-4 py-3 text-center text-sm font-medium">Action</th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={`skeleton-${i}`}>
                    {Array.from({ length: 9 }).map((__, j) => (
                      <TableCell key={`cell-${i}-${j}`}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : current.length > 0
              ? current.map((p) => (
                  <TableRow key={p.productCode} className="hover:bg-blue-50/40 transition-colors">
                    <TableCell>{highlight(p.productCode, searchTerm)}</TableCell>
                    <TableCell>{highlight(p.productName, searchTerm)}</TableCell>
                    <TableCell>{p.productLine}</TableCell>
                    <TableCell>{p.productScale}</TableCell>
                    <TableCell>{highlight(p.productVendor, searchTerm)}</TableCell>
                    <TableCell className="text-right">{p.quantityInStock}</TableCell>
                    <TableCell className="text-right">{p.buyPrice}</TableCell>
                    <TableCell className="text-right">{p.MSRP}</TableCell>
                    <TableCell className="flex gap-1 justify-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Edit product"
                              onClick={() => {
                                setCurrentProduct(p);
                                setModal({ ...modal, edit: true });
                              }}
                            >
                              <Pencil className="w-4 h-4 text-blue-600" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Edit</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Delete product"
                              onClick={() => {
                                setCurrentProduct(p);
                                setModal({ ...modal, delete: true });
                              }}
                            >
                              <Trash className="w-4 h-4 text-red-600" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                  </TableRow>
                ))
              : (
                <TableRow>
                  <TableCell colSpan={9}>
                    <div className="flex flex-col items-center justify-center py-10 text-center text-gray-600 gap-3">
                      <PackageOpen className="w-10 h-10 opacity-60" />
                      <p className="font-medium">No products found</p>
                      <p className="text-sm text-gray-500">
                        Try adjusting your search or filters, or create a new product.
                      </p>
                      <Dialog
                        open={modal.create}
                        onOpenChange={(open) => {
                          setModal({ ...modal, create: open });
                          if (open) resetProduct();
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button className="mt-2">+ Create Product</Button>
                        </DialogTrigger>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <span className="text-gray-600 text-sm">
          Page {currentPage} of {totalPages} • {sorted.length} items
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          {Array.from({ length: totalPages })
            .slice(
              Math.max(0, currentPage - 3),
              Math.max(0, currentPage - 3) + Math.min(totalPages, 5)
            )
            .map((_, idx) => {
              const page = Math.max(1, currentPage - 2) + idx;
              if (page > totalPages) return null;
              return (
                <Button
                  key={page}
                  variant={page === currentPage ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              );
            })}

          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Edit Modal */}
      <Dialog open={modal.edit} onOpenChange={(open) => setModal({ ...modal, edit: open })}>
        <DialogContent className="max-w-lg rounded-xl">
          <DialogHeader className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold">Edit Product</DialogTitle>
          </DialogHeader>
          {currentProduct && <ProductForm data={currentProduct} setData={setCurrentProduct} isEdit />}
          <DialogFooter className="flex justify-end gap-2 mt-4">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button className="bg-blue-600 text-white" onClick={handleUpdate} disabled={isUpdating}>
              {isUpdating ? 'Updating…' : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={modal.delete} onOpenChange={(open) => setModal({ ...modal, delete: open })}>
        <DialogContent className="max-w-md rounded-xl">
          <DialogHeader className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold text-red-600">Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600">
            Are you sure you want to delete <strong>{currentProduct?.productName}</strong>?
          </p>
          <DialogFooter className="flex justify-end gap-2 mt-4">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
