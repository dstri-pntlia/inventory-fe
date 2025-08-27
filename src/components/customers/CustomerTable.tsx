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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';

import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '@/lib/api/customer';
import { Customer } from '@/types/customer';
import CustomerForm from './CustomerForm';

export default function CustomerTable() {
  const [customers, setCustomer] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [modal, setModal] = useState({ create: false, edit: false, delete: false });

  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(null);

  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // submit states
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // undo delete
  const [lastDeleted, setLastDeleted] = useState<Customer | null>(null);

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await getCustomers();
      setCustomer(data);
    } catch (e) {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Reset product data
  const resetCustomer = () =>
    setCurrentCustomer({
      customerNumber: 0,
      customerName: '',
      contactLastName: '',
      contactFirstName: '',
      phone: '',
      addressLine1: '',
      city: '',
      country: '',
    });

  // Handlers
  const handleCreate = async () => {
    if (!currentCustomer) return;
    setIsCreating(true);
    try {
      await createCustomer(currentCustomer);
      toast.success('customers created', { description: `${currentCustomer.customerName} has been created.` });
      fetchCustomers();
      setModal({ ...modal, create: false });
      resetCustomer();
    } catch (error) {
      toast.error('Failed to create Customer');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async () => {
    if (!currentCustomer) return;
    setIsUpdating(true);
    try {
      await updateCustomer(currentCustomer.customerNumber, currentCustomer);
      toast.success('Customer updated', { description: `${currentCustomer.customerName} has been updated.` });
      fetchCustomers();
      setModal({ ...modal, edit: false });
    } catch (error) {
      toast.error('Failed to update Customer');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!currentCustomer) return;
    setIsDeleting(true);
    try {
      const toDelete = currentCustomer;
      await deleteCustomer(toDelete.customerNumber);
      setLastDeleted(toDelete);

      toast.success('Customer deleted', {
        description: `${toDelete.customerName} was deleted.`,
        action: {
          label: 'Undo',
          onClick: async () => {
            try {
              await createCustomer(toDelete);
              toast.success('Deletion undone', { description: `${toDelete.customerName} restored.` });
              fetchCustomers();
            } catch {
              toast.error('Failed to undo delete');
            }
          },
        },
      });

      fetchCustomers();
      setModal({ ...modal, delete: false });
    } catch (error) {
      toast.error('Failed to delete customer');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter hanya berdasarkan searchTerm
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return customers.filter((p) => {
      return (
        !q ||
        String(p.customerNumber).includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
      );
    });
  }, [customers, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const current = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, currentPage, rowsPerPage]);

    const highlight = (text: string | number, q: string) => {
      const str = String(text);
      if (!q) return str;
      const idx = str.toLowerCase().indexOf(q.toLowerCase());
      if (idx === -1) return str;
      return (
        <>
          {str.slice(0, idx)}
          <mark className="bg-yellow-200 rounded px-0.5">{str.slice(idx, idx + q.length)}</mark>
          {str.slice(idx + q.length)}
        </>
      );
    };


  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-2 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-xl p-4 shadow-md">
        <div>
          <h1 className="text-2xl font-bold">Customer Management</h1>
          <p className="text-sm text-gray-300">Manage, search, and edit your customer.</p>
        </div>

        <Dialog
          open={modal.create}
          onOpenChange={(open) => {
            setModal({ ...modal, create: open });
            if (open) resetCustomer();
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-white text-blue-600 font-semibold hover:bg-gray-100 shadow">
              + Create Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg rounded-xl shadow-lg">
            <DialogHeader className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold">Create Customer</DialogTitle>
            </DialogHeader>
            {currentCustomer && <CustomerForm data={currentCustomer} setData={setCurrentCustomer} />}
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

      {/* Search */}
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

        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-600">Rows per page</span>
          <select
            className="border rounded px-2 py-1"
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            {[10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <th className="px-4 py-3 text-left text-sm font-medium">Customer Number</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Last Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium">First Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Phone</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Address</th>
              <th className="px-4 py-3 text-right text-sm font-medium">City</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Country</th>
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
                  <TableRow key={p.customerNumber} className="hover:bg-blue-50/40 transition-colors">
                    <TableCell>{highlight(p.customerNumber, searchTerm)}</TableCell>
                    <TableCell>{highlight(p.customerName, searchTerm)}</TableCell>
                    <TableCell>{p.contactLastName}</TableCell>
                    <TableCell>{p.contactFirstName}</TableCell>
                    <TableCell>{highlight(p.phone, searchTerm)}</TableCell>
                    <TableCell className="text-right">{p.addressLine1}</TableCell>
                    <TableCell className="text-right">{p.city}</TableCell>
                    <TableCell className="text-right">{p.country}</TableCell>
                    <TableCell className="flex gap-1 justify-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Edit customer"
                              onClick={() => {
                                setCurrentCustomer(p);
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
                              aria-label="Delete customer"
                              onClick={() => {
                                setCurrentCustomer(p);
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
                      <p className="font-medium">No Customers found</p>
                      <p className="text-sm text-gray-500">
                        Try adjusting your search or create a new Customer.
                      </p>
                      <Dialog
                        open={modal.create}
                        onOpenChange={(open) => {
                          setModal({ ...modal, create: open });
                          if (open) resetCustomer();
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button className="mt-2">+ Create Customer</Button>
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
          Page {currentPage} of {totalPages} • {filtered.length} items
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
            <DialogTitle className="text-xl font-bold">Edit Customer</DialogTitle>
          </DialogHeader>
          {currentCustomer && <CustomerForm data={currentCustomer} setData={setCurrentCustomer} isEdit />}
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
            Are you sure you want to delete <strong>{currentCustomer?.customerName}</strong>?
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
