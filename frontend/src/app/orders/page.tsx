'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, ChevronRight } from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { useLanguageStore, useAuthStore } from '@/lib/store';
import { formatPrice, formatDate } from '@/lib/utils';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function OrdersPage() {
  const router = useRouter();
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    try {
      const res = await ordersApi.getAll();
      setOrders(res.data.data || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="bg-gray-200 h-24 rounded-lg"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {language === 'en' && 'My Orders'}
        {language === 'sw' && 'Oda Zangu'}
        {language === 'zh' && '我的订单'}
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-4">
            {language === 'en' && 'No orders yet'}
            {language === 'sw' && 'Hakuna oda bado'}
            {language === 'zh' && '暂无订单'}
          </h2>
          <Link href="/products" className="btn btn-primary">
            {language === 'en' && 'Start Shopping'}
            {language === 'sw' && 'Anza Kununua'}
            {language === 'zh' && '开始购物'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Link key={order.id} href={`/orders/${order.id}`} className="card hover:shadow-lg transition flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <span className="font-bold text-lg">{order.order_number}</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
                <p className="text-gray-600 text-sm">{formatDate(order.created_at)}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {order.items_count || order.order_items?.length || 0} {language === 'en' ? 'items' : language === 'sw' ? 'bidhaa' : '件商品'}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-xl font-bold text-primary-600">{formatPrice(order.total_amount)}</span>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
