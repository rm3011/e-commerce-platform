'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { ShoppingBagIcon, EyeIcon } from '@heroicons/react/24/outline';

interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  quantity: number;
  price: number;
  status: string;
  tracking_number: string | null;
}

interface Order {
  id: number;
  order_number: string;
  total_amount: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders');
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cream-50 to-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Please Login</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to view your orders</p>
          <Link href="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-raspberry-600 text-white rounded-full">
            Login to Continue
          </Link>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cream-50 to-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Orders Yet</h2>
          <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
          <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-raspberry-600 text-white rounded-full">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-white py-8 sm:py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-8">My Orders</h1>
          
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-cream-200 overflow-hidden">
                <div className="p-6 border-b border-cream-200 bg-cream-50">
                  <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Order #{order.order_number}</p>
                      <p className="text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div>
                      <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        {order.status || 'Confirmed'}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-raspberry-600">₹{order.total_amount.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>
                
                <div className="divide-y divide-cream-200">
                  {order.items.map((item) => (
                    <div key={item.id} className="p-4 flex items-center gap-4">
                      <div className="relative w-16 h-16 bg-cream-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product_image ? (
                          <Image src={item.product_image} alt={item.product_name} fill className="object-cover" unoptimized />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <ShoppingBagIcon className="w-6 h-6 text-cream-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800">{item.product_name}</h3>
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        <p className="text-sm font-semibold text-raspberry-600">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                      <Link href={`/orders/${order.id}`}>
                        <button className="p-2 text-raspberry-600 hover:bg-raspberry-50 rounded-lg transition-colors">
                          <EyeIcon className="w-5 h-5" />
                        </button>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}