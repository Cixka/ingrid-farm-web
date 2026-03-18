'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useLanguageStore, useCartStore } from '@/lib/store';
import { useEffect, useState, useRef } from 'react';
import { mockProducts } from '@/lib/mockProducts';
import { ShoppingCart, Zap } from 'lucide-react';

// Products under KSh 500
const DEALS = mockProducts.filter((p) => p.price < 500).slice(0, 20);

export default function Hero() {
  const { language } = useLanguageStore();
  const { addItem } = useCartStore();
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const l = (en: string, sw: string, zh: string) =>
    language === 'en' ? en : language === 'sw' ? sw : zh;

  const goTo = (idx: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 300);
  };

  useEffect(() => {
    timerRef.current = setInterval(() => {
      goTo((current + 1) % DEALS.length);
    }, 3000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [current]);

  const product = DEALS[current];

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name_en,
      price: product.price,
      quantity: 1,
      image: product.images?.[0] || '',
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-green-500 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">

          {/* Left: headline + CTA */}
          <div>
            <div className="inline-flex items-center space-x-2 bg-white/20 rounded-full px-4 py-1 mb-4 text-sm font-medium">
              <Zap className="h-4 w-4 text-yellow-300" />
              <span>{l('Deals Under KSh 500', 'Ofa Chini ya KSh 500', '500先令以下特惠')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              {l('Fresh Farm Products & Chinese Food', 'Bidhaa Safi za Shamba & Chakula cha Kichina', '新鲜农产品与中国食品')}
            </h1>
            <p className="text-lg text-primary-100 mb-8">
              {l('INGRIDGREEN LIMITED — 500+ products delivered across Kenya', 'INGRIDGREEN LIMITED — Bidhaa 500+ zinafikishwa Kenya nzima', 'INGRIDGREEN LIMITED — 500+产品配送至肯尼亚各地')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className="bg-white text-primary-700 px-7 py-3 rounded-lg font-bold hover:bg-gray-100 transition">
                {l('Shop Now', 'Nunua Sasa', '立即购物')}
              </Link>
              <Link href="/checkout" className="border-2 border-white px-7 py-3 rounded-lg font-bold hover:bg-white hover:text-primary-700 transition">
                {l('Order Now', 'Agiza Sasa', '立即下单')}
              </Link>
            </div>
          </div>

          {/* Right: animated product card */}
          <div className="flex flex-col items-center">
            <p className="text-primary-100 text-sm mb-3 font-medium uppercase tracking-wider">
              {l('Products on Offer', 'Bidhaa za Ofa', '特价商品')}
            </p>

            <div
              className={`bg-white rounded-2xl shadow-2xl w-full max-w-sm transition-all duration-300 ${
                animating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
              }`}
            >
              {/* Product image */}
              <div className="relative h-52 rounded-t-2xl overflow-hidden bg-gray-100">
                <Image
                  src={product.images[0]}
                  alt={product.name_en}
                  fill
                  className="object-cover"
                  unoptimized
                />
                <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  {l('OFFER', 'OFA', '特惠')}
                </div>
                <div className="absolute top-3 right-3 bg-green-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                  KSh {product.price}
                </div>
              </div>

              {/* Product info */}
              <div className="p-4">
                <h3 className="text-gray-900 font-bold text-lg leading-tight mb-1">
                  {language === 'en' ? product.name_en : language === 'sw' ? product.name_sw : product.name_zh}
                </h3>
                <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                  {product.description_en}
                </p>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-primary-600">KSh {product.price}</span>
                    <span className="text-gray-400 text-sm ml-1">/ {product.unit}</span>
                  </div>
                  <button
                    onClick={handleAddToCart}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                      addedId === product.id
                        ? 'bg-green-500 text-white scale-95'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>{addedId === product.id ? l('Added!', 'Imeongezwa!', '已添加!') : l('Add to Cart', 'Ongeza', '加入购物车')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Dot indicators */}
            <div className="flex space-x-1.5 mt-4">
              {DEALS.slice(0, 10).map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`rounded-full transition-all ${
                    i === current % 10 ? 'bg-white w-5 h-2' : 'bg-white/40 w-2 h-2'
                  }`}
                />
              ))}
            </div>

            <p className="text-primary-200 text-xs mt-2">
              {current + 1} / {DEALS.length} {l('deals', 'ofa', '特惠')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
