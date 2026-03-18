'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useLanguageStore, useCartStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';

const DELIVERY_FEE = 200;

export default function CartPage() {
  const { language } = useLanguageStore();
  const { items, updateQuantity, removeItem } = useCartStore();

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = subtotal + (items.length > 0 ? DELIVERY_FEE : 0);

  const handleRemove = (productId: string) => {
    removeItem(productId);
    toast.success(
      language === 'en' ? 'Item removed' :
      language === 'sw' ? 'Bidhaa imeondolewa' : '商品已移除'
    );
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-4">
          {language === 'en' && 'Your cart is empty'}
          {language === 'sw' && 'Kikapu chako kiko tupu'}
          {language === 'zh' && '购物车是空的'}
        </h2>
        <Link href="/products" className="btn btn-primary">
          {language === 'en' && 'Start Shopping'}
          {language === 'sw' && 'Anza Kununua'}
          {language === 'zh' && '开始购物'}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {language === 'en' && 'Shopping Cart'}
        {language === 'sw' && 'Kikapu cha Ununuzi'}
        {language === 'zh' && '购物车'}
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.productId} className="card flex items-center space-x-4">
              <div className="relative h-20 w-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">🌾</div>
                )}
              </div>

              <div className="flex-grow">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-primary-600 font-bold">{formatPrice(item.price)}</p>
              </div>

              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  className="px-3 py-1 hover:bg-gray-100 font-bold text-lg"
                >
                  −
                </button>
                <span className="px-4 py-1 font-medium">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  className="px-3 py-1 hover:bg-gray-100 font-bold text-lg"
                >
                  +
                </button>
              </div>

              <p className="font-bold w-24 text-right">{formatPrice(item.price * item.quantity)}</p>

              <button
                onClick={() => handleRemove(item.productId)}
                className="text-red-500 hover:text-red-700 p-2"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="card h-fit sticky top-20">
          <h2 className="text-xl font-bold mb-6">
            {language === 'en' && 'Order Summary'}
            {language === 'sw' && 'Muhtasari wa Oda'}
            {language === 'zh' && '订单摘要'}
          </h2>

          <div className="space-y-3 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">
                {language === 'en' && 'Subtotal'}
                {language === 'sw' && 'Jumla ndogo'}
                {language === 'zh' && '小计'}
              </span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">
                {language === 'en' && 'Delivery'}
                {language === 'sw' && 'Utoaji'}
                {language === 'zh' && '配送费'}
              </span>
              <span>{formatPrice(DELIVERY_FEE)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg">
              <span>
                {language === 'en' && 'Total'}
                {language === 'sw' && 'Jumla'}
                {language === 'zh' && '总计'}
              </span>
              <span className="text-primary-600">{formatPrice(total)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="w-full btn btn-primary flex items-center justify-center space-x-2 py-3"
          >
            <span>
              {language === 'en' && 'Proceed to Checkout'}
              {language === 'sw' && 'Endelea Kulipa'}
              {language === 'zh' && '去结账'}
            </span>
            <ArrowRight className="h-5 w-5" />
          </Link>

          <Link href="/products" className="block text-center mt-4 text-primary-600 hover:underline">
            {language === 'en' && 'Continue Shopping'}
            {language === 'sw' && 'Endelea Kununua'}
            {language === 'zh' && '继续购物'}
          </Link>
        </div>
      </div>
    </div>
  );
}
