'use client';

import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { getSales, getTopProducts, getSummary, getLowStock, getRecentOrders } from '@/lib/api/dashboard';
import { Sales, TopProduct, Summary, LowStock, RecentOrder } from '@/types/dashboard';
import { DollarSign, Package, Users, AlertTriangle } from "lucide-react";

const COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#1d4ed8']; // Tailwind blue shades

export default function Dashboard() {
  const [salesData, setSalesData] = useState<Sales[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [lowStock, setLowStock] = useState<LowStock[]>([]);
const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const fetchData = async () => {
    try {
      const [sales, products, summaryData, lowStockData, recentOrdersData] = await Promise.all([
        getSales(),
        getTopProducts(5),
        getSummary(),
        getLowStock(5),
        getRecentOrders(5)
      ]);

      setSalesData(sales);
      setTopProducts(products);
      setSummary(summaryData);
      setLowStock(lowStockData);
      setRecentOrders(recentOrdersData);
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white text-black rounded-lg p-4 shadow flex items-center space-x-4">
            <div className="bg-blue-100 p-2 rounded-full">
              <DollarSign className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm">Total Sales</p>
              <h3 className="text-2xl font-bold">${summary.totalSales.toLocaleString()}</h3>
            </div>
          </div>

          <div className="bg-white text-black rounded-lg p-4 shadow flex items-center space-x-4">
            <div className="bg-green-100 p-2 rounded-full">
              <Package className="h-5 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm">Total Orders</p>
              <h3 className="text-2xl font-bold">{summary.totalOrders}</h3>
            </div>
          </div>

          <div className="bg-white text-black rounded-lg p-4 shadow flex items-center space-x-4">
            <div className="bg-purple-100 p-3 rounded-full">
              <Users className="h-5 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm">Total Customers</p>
              <h3 className="text-2xl font-bold">{summary.totalCustomers}</h3>
            </div>
          </div>

          <div className="bg-white text-black rounded-lg p-4 shadow flex items-center space-x-4">
            <div className="bg-red-100 p-3 rounded-full">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm">Low Stock</p>
              <h3 className="text-2xl font-bold">{summary.lowStock}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sales by Month */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Sales by Month</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={salesData} barSize={40}>
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="sales" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Top 5 Products</h2>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={topProducts}
                dataKey="sales"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={3}
              >
                {topProducts.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      {/* Recent Orders */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="py-3 px-7 text-left">Order ID</th>
                <th className="py-3 px-4 text-left">Customer</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order, index) => (
                <tr
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } hover:bg-blue-50 transition-colors`}
                >
                  <td className="py-3 px-4">{order.orderId}</td>
                  <td className="py-3 px-4">{order.customer}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        order.status === "Completed"
                          ? "bg-green-100 text-green-600"
                          : order.status === "Pending"
                          ? "bg-yellow-100 text-yellow-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">${order.amount.toLocaleString()}</td>
                  <td className="py-3 px-4 text-gray-500">
                  {new Date(order.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

        {/* Low Stock Products */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Low Stock Products</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="py-3 px-4 text-left">Product</th>
                <th className="py-3 px-4 text-right">Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((item, index) => (
                <tr
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } hover:bg-blue-50 transition-colors`}
                >
                  <td className="py-3 px-4">{item.productName}</td>
                  <td className="py-3 px-4 text-right font-semibold">{item.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  );
}
