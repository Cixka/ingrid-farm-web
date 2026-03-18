'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { ShoppingCart, ArrowLeft, Package, MapPin } from 'lucide-react';
import { productsApi } from '@/lib/api';
import { useLanguageStore, useCartStore } from '@/lib/store';
import { getProductName, getProductDescription, formatPrice } from '@/lib/utils';
import { getMockProductById } from '@/lib/mockProducts';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { language } = useLanguageStore();
  const { addItem } = useCartStore();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    if (id) loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const response = await productsApi.getById(id as string);
      const data = response.data.data;
      setProduct(data || getMockProductById(id as string));
    } catch {
      // API not available - use mock data
      const mock = getMockProductById(id as string);
      if (mock) {
        setProduct(mock);
      } else {
        toast.error('Product not found');
        router.push('/products');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      for (let i = 0; i < quantity; i++) {
        addItem({
          id: product.id,
          productId: product.id,
          name: getProductName(product, 'en'),
          price: product.price,
          quantity: 1,
          image: product.images?.[0] || '',
        });
      }
      toast.success(
        language === 'en' ? `${quantity} item(s) added to cart` :
        language === 'sw' ? `Vitu ${quantity} vimeongezwa kwenye kikapu` :
        `${quantity}件商品已加入购物车`
      );
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse grid md:grid-cols-2 gap-12">
          <div className="bg-gray-200 h-96 rounded-xl"></div>
          <div className="space-y-4">
            <div className="bg-gray-200 h-8 rounded w-3/4"></div>
            <div className="bg-gray-200 h-6 rounded w-1/4"></div>
            <div className="bg-gray-200 h-24 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-8"
      >
        <ArrowLeft className="h-5 w-5" />
        <span>
          {language === 'en' && 'Back'}
          {language === 'sw' && 'Rudi'}
          {language === 'zh' && '返回'}
        </span>
      </button>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="relative h-96 bg-gray-100 rounded-xl overflow-hidden">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={getProductName(product, language)}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-8xl">🌾</div>
          )}
          {product.is_featured && (
            <span className="absolute top-4 right-4 bg-yellow-400 text-sm font-bold px-3 py-1 rounded-full">
              {language === 'en' && 'Featured'}
              {language === 'sw' && 'Maarufu'}
              {language === 'zh' && '特色'}
            </span>
          )}
        </div>

        {/* Product Info */}
        <div>
          <span className="text-sm text-primary-600 font-medium uppercase tracking-wide">
            {product.category} › {product.subcategory}
          </span>
          <h1 className="text-3xl font-bold mt-2 mb-4">
            {getProductName(product, language)}
          </h1>

          <div className="flex items-baseline space-x-3 mb-6">
            <span className="text-4xl font-bold text-primary-600">
              {formatPrice(product.price)}
            </span>
            <span className="text-gray-500">/ {product.unit}</span>
          </div>

          <p className="text-gray-600 mb-6 leading-relaxed">
            {getProductDescription(product, language)}
          </p>

          <div className="flex items-center space-x-4 mb-6 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Package className="h-4 w-4" />
              <span>
                {product.stock_quantity > 0
                  ? `${product.stock_quantity} ${language === 'en' ? 'in stock' : language === 'sw' ? 'zinapatikana' : '有货'}`
                  : (language === 'en' ? 'Out of stock' : language === 'sw' ? 'Hazipatikani' : '缺货')}
              </span>
            </div>
            {product.origin && (
              <div className="flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span>{product.origin}</span>
              </div>
            )}
          </div>

          {product.stock_quantity > 0 && (
            <div className="flex items-center space-x-4 mb-6">
              <label className="font-medium">
                {language === 'en' && 'Quantity:'}
                {language === 'sw' && 'Idadi:'}
                {language === 'zh' && '数量:'}
              </label>
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 hover:bg-gray-100 text-xl font-bold"
                >
                  −
                </button>
                <span className="px-6 py-2 font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  className="px-4 py-2 hover:bg-gray-100 text-xl font-bold"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0 || addingToCart}
            className="w-full btn btn-primary flex items-center justify-center space-x-2 py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="h-5 w-5" />
            <span>
              {addingToCart
                ? (language === 'en' ? 'Adding...' : language === 'sw' ? 'Inaongeza...' : '添加中...')
                : product.stock_quantity === 0
                  ? (language === 'en' ? 'Out of Stock' : language === 'sw' ? 'Hazipatikani' : '缺货')
                  : (language === 'en' ? 'Add to Cart' : language === 'sw' ? 'Ongeza Kikapuni' : '加入购物车')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
