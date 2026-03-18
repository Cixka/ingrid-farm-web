'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { cartApi, ordersApi, paymentsApi, addressesApi } from '@/lib/api';
import { useLanguageStore, useAuthStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Smartphone, Truck, CheckCircle } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const [cart, setCart] = useState<any>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [step, setStep] = useState<'address' | 'payment' | 'confirm'>('address');

  const [form, setForm] = useState({
    addressId: '',
    paymentMethod: 'mpesa',
    mpesaPhone: user?.phone || '',
    notes: '',
    // New address fields
    street: '',
    city: '',
    county: '',
    phone: '',
  });

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    Promise.all([loadCart(), loadAddresses()]).finally(() => setLoading(false));
  }, [user]);

  const loadCart = async () => {
    const res = await cartApi.get();
    setCart(res.data.data);
  };

  const loadAddresses = async () => {
    try {
      const res = await addressesApi.getAll();
      const list = res.data.data || [];
      setAddresses(list);
      const def = list.find((a: any) => a.is_default);
      if (def) setForm((f) => ({ ...f, addressId: def.id }));
    } catch {}
  };

  const handlePlaceOrder = async () => {
    if (!form.addressId && !form.street) {
      toast.error(language === 'en' ? 'Please provide a delivery address' : language === 'sw' ? 'Tafadhali weka anwani ya utoaji' : '请提供配送地址');
      return;
    }
    setPlacing(true);
    try {
      let addressId = form.addressId;

      // Create new address if none selected
      if (!addressId && form.street) {
        const addrRes = await addressesApi.create({
          street: form.street,
          city: form.city,
          county: form.county,
          phone: form.phone || user?.phone,
          is_default: true,
        });
        addressId = addrRes.data.data.id;
      }

      // Create order
      const orderRes = await ordersApi.create({
        addressId,
        paymentMethod: form.paymentMethod,
        notes: form.notes,
      });

      const order = orderRes.data.data;

      // Initiate M-Pesa payment
      if (form.paymentMethod === 'mpesa') {
        await paymentsApi.initiate({
          orderId: order.id,
          phone: form.mpesaPhone,
          amount: order.total_amount,
        });
        toast.success(
          language === 'en' ? 'Check your phone for M-Pesa prompt!' :
          language === 'sw' ? 'Angalia simu yako kwa ombi la M-Pesa!' :
          '请查看手机上的M-Pesa提示！'
        );
      }

      router.push(`/orders/${order.id}?new=true`);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse"><div className="bg-gray-200 h-96 rounded-lg"></div></div>;

  const subtotal = cart?.subtotal || 0;
  const deliveryFee = 200;
  const tax = subtotal * 0.16;
  const total = subtotal + deliveryFee + tax;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {language === 'en' && 'Checkout'}
        {language === 'sw' && 'Malipo'}
        {language === 'zh' && '结账'}
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Truck className="h-5 w-5 text-primary-600" />
              <span>
                {language === 'en' && 'Delivery Address'}
                {language === 'sw' && 'Anwani ya Utoaji'}
                {language === 'zh' && '配送地址'}
              </span>
            </h2>

            {addresses.length > 0 && (
              <div className="space-y-3 mb-4">
                {addresses.map((addr: any) => (
                  <label key={addr.id} className={`flex items-start space-x-3 p-3 border-2 rounded-lg cursor-pointer ${form.addressId === addr.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={form.addressId === addr.id}
                      onChange={() => setForm({ ...form, addressId: addr.id })}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium">{addr.street}</p>
                      <p className="text-sm text-gray-600">{addr.city}, {addr.county}</p>
                      <p className="text-sm text-gray-600">{addr.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {/* New address form */}
            {!form.addressId && (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    {language === 'en' && 'Street Address'}
                    {language === 'sw' && 'Anwani ya Mtaa'}
                    {language === 'zh' && '街道地址'}
                  </label>
                  <input
                    type="text"
                    value={form.street}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    className="input"
                    placeholder="e.g. 123 Moi Avenue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === 'en' && 'City'}{language === 'sw' && 'Mji'}{language === 'zh' && '城市'}
                  </label>
                  <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input" placeholder="Nairobi" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === 'en' && 'County'}{language === 'sw' && 'Kaunti'}{language === 'zh' && '县'}
                  </label>
                  <input type="text" value={form.county} onChange={(e) => setForm({ ...form, county: e.target.value })} className="input" placeholder="Nairobi County" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    {language === 'en' && 'Phone'}{language === 'sw' && 'Simu'}{language === 'zh' && '电话'}
                  </label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="+254700000000" />
                </div>
              </div>
            )}

            {addresses.length > 0 && (
              <button onClick={() => setForm({ ...form, addressId: '' })} className="mt-3 text-sm text-primary-600 hover:underline">
                + {language === 'en' ? 'Use a different address' : language === 'sw' ? 'Tumia anwani nyingine' : '使用其他地址'}
              </button>
            )}
          </div>

          {/* Payment Method */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Smartphone className="h-5 w-5 text-primary-600" />
              <span>
                {language === 'en' && 'Payment Method'}
                {language === 'sw' && 'Njia ya Malipo'}
                {language === 'zh' && '支付方式'}
              </span>
            </h2>

            <div className="space-y-3">
              {[
                { value: 'mpesa', label: '📱 M-Pesa', desc: language === 'en' ? 'Pay with M-Pesa mobile money' : language === 'sw' ? 'Lipa na M-Pesa' : '使用M-Pesa支付' },
                { value: 'cash', label: '💵 Cash on Delivery', desc: language === 'en' ? 'Pay when delivered' : language === 'sw' ? 'Lipa unapopokea' : '货到付款' },
              ].map((method) => (
                <label key={method.value} className={`flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer ${form.paymentMethod === method.value ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                  <input
                    type="radio"
                    name="payment"
                    value={method.value}
                    checked={form.paymentMethod === method.value}
                    onChange={() => setForm({ ...form, paymentMethod: method.value })}
                  />
                  <div>
                    <p className="font-medium">{method.label}</p>
                    <p className="text-sm text-gray-600">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {form.paymentMethod === 'mpesa' && (
              <div className="mt-4">
                <label className="block text-sm font-medium mb-1">
                  {language === 'en' && 'M-Pesa Phone Number'}
                  {language === 'sw' && 'Nambari ya M-Pesa'}
                  {language === 'zh' && 'M-Pesa手机号'}
                </label>
                <input
                  type="tel"
                  value={form.mpesaPhone}
                  onChange={(e) => setForm({ ...form, mpesaPhone: e.target.value })}
                  className="input"
                  placeholder="+254700000000"
                />
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="card">
            <label className="block text-sm font-medium mb-2">
              {language === 'en' && 'Order Notes (optional)'}
              {language === 'sw' && 'Maelezo ya Oda (si lazima)'}
              {language === 'zh' && '订单备注（可选）'}
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input h-24 resize-none"
              placeholder={language === 'en' ? 'Any special instructions...' : language === 'sw' ? 'Maelekezo maalum...' : '特殊说明...'}
            />
          </div>
        </div>

        {/* Right: Summary */}
        <div className="card h-fit sticky top-20">
          <h2 className="text-xl font-bold mb-6">
            {language === 'en' && 'Order Summary'}
            {language === 'sw' && 'Muhtasari wa Oda'}
            {language === 'zh' && '订单摘要'}
          </h2>

          <div className="space-y-3 mb-6 text-sm">
            {cart?.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-gray-600">{item.name} × {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>{language === 'en' ? 'Subtotal' : language === 'sw' ? 'Jumla ndogo' : '小计'}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{language === 'en' ? 'Tax (16%)' : language === 'sw' ? 'Kodi (16%)' : '税(16%)'}</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{language === 'en' ? 'Delivery' : language === 'sw' ? 'Utoaji' : '配送'}</span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>{language === 'en' ? 'Total' : language === 'sw' ? 'Jumla' : '总计'}</span>
                <span className="text-primary-600">{formatPrice(total)}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={placing}
            className="w-full btn btn-primary py-4 text-lg flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <CheckCircle className="h-5 w-5" />
            <span>
              {placing
                ? (language === 'en' ? 'Placing Order...' : language === 'sw' ? 'Inaweka Oda...' : '下单中...')
                : (language === 'en' ? 'Place Order' : language === 'sw' ? 'Weka Oda' : '下单')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
