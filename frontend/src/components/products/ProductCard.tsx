'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useLanguageStore, useCartStore } from '@/lib/store';
import { getProductName, formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { language } = useLanguageStore();
  const { addItem } = useCartStore();
  const name = getProductName(product, language);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      productId: product.id,
      name: getProductName(product, 'en'),
      price: product.price,
      quantity: 1,
      image: product.images?.[0] || '',
    });
    toast.success(
      language === 'en' ? 'Added to cart' :
      language === 'sw' ? 'Imeongezwa kwenye kikapu' :
      '已添加到购物车'
    );
  };

  return (
    <Link href={`/products/${product.id}`} className="card hover:shadow-lg transition group p-2 sm:p-4">
      <div className="relative h-24 sm:h-48 mb-2 sm:mb-4 overflow-hidden rounded-lg bg-gray-100">
        {product.images && product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={name}
            fill
            className="object-cover group-hover:scale-110 transition"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl sm:text-6xl">
            🌾
          </div>
        )}
        {product.is_featured && (
          <span className="absolute top-1 right-1 bg-yellow-400 text-xs font-bold px-1 py-0.5 rounded text-[10px] sm:text-xs">
            {language === 'en' && 'Featured'}
            {language === 'sw' && 'Maarufu'}
            {language === 'zh' && '特色'}
          </span>
        )}
      </div>

      <h3 className="font-semibold text-xs sm:text-lg mb-1 sm:mb-2 line-clamp-2 leading-tight">{name}</h3>

      <div className="flex items-center justify-between mb-1 sm:mb-3">
        <span className="text-sm sm:text-2xl font-bold text-primary-600">
          {formatPrice(product.price)}
        </span>
        <span className="text-[10px] sm:text-sm text-gray-500 hidden sm:block">
          {product.unit}
        </span>
      </div>

      {product.stock_quantity > 0 ? (
        <button
          onClick={handleAddToCart}
          className="w-full flex items-center justify-center space-x-1 bg-primary-600 text-white rounded py-1 sm:py-2 text-xs sm:text-sm font-medium hover:bg-primary-700 transition"
        >
          <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">
            {language === 'en' && 'Add to Cart'}
            {language === 'sw' && 'Ongeza'}
            {language === 'zh' && '加入购物车'}
          </span>
          <span className="sm:hidden">
            {language === 'en' && 'Add'}
            {language === 'sw' && '+'}
            {language === 'zh' && '加'}
          </span>
        </button>
      ) : (
        <button disabled className="w-full rounded py-1 sm:py-2 text-xs sm:text-sm bg-gray-300 text-gray-500 cursor-not-allowed">
          {language === 'en' && 'Out of Stock'}
          {language === 'sw' && 'Hazipatikani'}
          {language === 'zh' && '缺货'}
        </button>
      )}
    </Link>
  );
}
