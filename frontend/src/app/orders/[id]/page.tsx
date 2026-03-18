'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Package, Truck, MapPin, ArrowLeft } from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { useLanguageStore, useAuthStore } from '@/lib/store';
import { formatPrice, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNew = searchParams.get('new') === 'true';
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    loadOrder();
    if (isNew) {
      toast.success(
        language === 'en' ? 'Order placed successfully!' :
        language === 'sw' ? 'Oda imewekwa kikamilifu!' :
        '订单下单成功！'
      );
    }
  }, [id, user]);

  const loadOrder = async () => {
    try {
      const res = await ordersApi.getById(id as string);
      setOrder(res.data.data);
    } catch {
      toast.error('Order not found');
      router.push('/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm(language === 'en' ? 'Cancel this order?' : language === 'sw' ? 'Ghairi oda hii?' : '取消此订单？')) return;
    try {
      await ordersApi.cancel(id as string);
      toast.success(language === 'en' ? 'Order cancelled' : language === 'sw' ? 'Oda imeghairiwa' : '订单已取消');
      loadOrder();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Cannot cancel order');
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse"><div className="bg-gray-200 h-96 rounded-lg"></div></div>;
  if (!order) return null;

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => router.push('/orders')} className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-6">
        <ArrowLeft className="h-5 w-5" />
        <span>{language === 'en' ? 'My Orders' : language === 'sw' ? 'Oda Zangu' : '我的订单'}</span>
      </button>

      {/* Header */}
      <div className="card mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{order.order_number}</h1>
            <p className="text-gray-600 mt-1">{formatDate(order.created_at)}</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
            {['pending', 'confirmed'].includes(order.status) && (
              <button onClick={handleCancel} className="text-sm text-red-600 hover:underline">
                {language === 'en' ? 'Cancel Order' : language === 'sw' ? 'Ghairi Oda' : '取消订单'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Progress Tracker */}
      {order.status !== 'cancelled' && (
        <div className="card mb-6">
          <h2 className="font-bold mb-6">
            {language === 'en' ? 'Order Progress' : language === 'sw' ? 'Maendeleo ya Oda' : '订单进度'}
          </h2>
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((step, index) => (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index <= currentStep ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {index < currentStep ? <CheckCircle className="h-5 w-5" /> : index + 1}
                  </div>
                  <span className="text-xs mt-1 text-center capitalize hidden sm:block">{step}</span>
                </div>
                {index < STATUS_STEPS.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 ${index < currentStep ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Order Items */}
        <div className="card">
          <h2 className="font-bold mb-4 flex items-center space-x-2">
            <Package className="h-5 w-5 text-primary-600" />
            <span>{language === 'en' ? 'Items' : language === 'sw' ? 'Bidhaa' : '商品'}</span>
          </h2>
          <div className="space-y-3">
            {order.order_items?.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <p className="font-medium">{item.product_name || item.name}</p>
                  <p className="text-sm text-gray-600">{formatPrice(item.unit_price)} × {item.quantity}</p>
                </div>
                <span className="font-semibold">{formatPrice(item.total_price || item.unit_price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>{language === 'en' ? 'Subtotal' : language === 'sw' ? 'Jumla ndogo' : '小计'}</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{language === 'en' ? 'Tax' : language === 'sw' ? 'Kodi' : '税'}</span>
              <span>{formatPrice(order.tax_amount)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{language === 'en' ? 'Delivery' : language === 'sw' ? 'Utoaji' : '配送'}</span>
              <span>{formatPrice(order.delivery_fee)}</span>
            </div>
            <div className="flex justify-between font-bold text-base border-t pt-2">
              <span>{language === 'en' ? 'Total' : language === 'sw' ? 'Jumla' : '总计'}</span>
              <span className="text-primary-600">{formatPrice(order.total_amount)}</span>
            </div>
          </div>
        </div>

        {/* Delivery & Payment Info */}
        <div className="space-y-6">
          {order.delivery_address && (
            <div className="card">
              <h2 className="font-bold mb-3 flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-primary-600" />
                <span>{language === 'en' ? 'Delivery Address' : language === 'sw' ? 'Anwani ya Utoaji' : '配送地址'}</span>
              </h2>
              <p className="text-gray-700">{order.delivery_address.street}</p>
              <p className="text-gray-600">{order.delivery_address.city}, {order.delivery_address.county}</p>
              <p className="text-gray-600">{order.delivery_address.phone}</p>
            </div>
          )}

          <div className="card">
            <h2 className="font-bold mb-3 flex items-center space-x-2">
              <Truck className="h-5 w-5 text-primary-600" />
              <span>{language === 'en' ? 'Payment' : language === 'sw' ? 'Malipo' : '支付'}</span>
            </h2>
            <p className="capitalize text-gray-700">{order.payment_method?.replace('_', ' ')}</p>
            <p className={`text-sm font-medium mt-1 ${order.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
              {order.payment_status?.charAt(0).toUpperCase() + order.payment_status?.slice(1)}
            </p>
          </div>

          {order.notes && (
            <div className="card">
              <h2 className="font-bold mb-2">{language === 'en' ? 'Notes' : language === 'sw' ? 'Maelezo' : '备注'}</h2>
              <p className="text-gray-600">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
