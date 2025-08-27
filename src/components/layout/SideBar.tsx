'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingCart, Users, Menu } from 'lucide-react';

interface SidebarProps {
  children: ReactNode;
}

export default function Sidebar({ children }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      active: pathname === '/dashboard',
    },
    {
      name: 'Products',
      href: '/products',
      icon: Package,
      active: pathname.startsWith('/products'),
    },
    {
      name: 'Orders',
      href: '/orders',
      icon: ShoppingCart,
      active: pathname.startsWith('/orders'),
    },
    {
      name: 'Customers',
      href: '/customers',
      icon: Users,
      active: pathname.startsWith('/customers'),
    },
  ];

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div
        className={`bg-gradient-to-b from-gray-900 to-gray-800 text-white flex flex-col shadow-lg transition-all duration-300
        ${isOpen ? 'w-64' : 'w-16'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          {isOpen && <h1 className="text-lg font-bold tracking-wide">INVENTORY</h1>}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg hover:bg-gray-700 transition-color"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <div className="flex-1 px-2 py-4 space-y-2">
          {navItems.map((item) => (
            <Link key={item.name} href={item.href}>
              <div
                className={`group flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all relative
                ${item.active ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
              >
                {item.active && (
                  <span className="absolute left-0 top-0 h-full w-1 rounded-r-lg bg-white"></span>
                )}
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {isOpen && <span className="font-medium">{item.name}</span>}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 bg-gray-50 overflow-auto">{children}</div>
    </div>
  );
}
