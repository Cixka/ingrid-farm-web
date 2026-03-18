'use client';

import { useEffect, useState } from 'react';
import { productsApi } from '@/lib/api';
import ProductCard from '@/components/products/ProductCard';
import Hero from '@/components/home/Hero';
import Categories from '@/components/home/Categories';
import { useLanguageStore } from '@/lib/store';
import { getFeaturedMockProducts } from '@/lib/mockProducts';
import { blogPosts } from '@/lib/blogPosts';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, ArrowRight } from 'lucide-react';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguageStore();

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      const response = await productsApi.getFeatured();
      const data = response.data.data;
      setFeaturedProducts(data?.length ? data : getFeaturedMockProducts());
    } catch {
      // API not available - use mock data
      setFeaturedProducts(getFeaturedMockProducts());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Hero />
      <Categories />

      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8">
          {language === 'en' && 'Featured Products'}
          {language === 'sw' && 'Bidhaa Maarufu'}
          {language === 'zh' && '特色产品'}
        </h2>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-24 sm:h-48 rounded-lg mb-2"></div>
                <div className="bg-gray-200 h-3 rounded mb-1"></div>
                <div className="bg-gray-200 h-3 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {featuredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-primary-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">            <div>
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="text-xl font-bold mb-2">
                {language === 'en' && 'Fast Delivery'}
                {language === 'sw' && 'Utoaji wa Haraka'}
                {language === 'zh' && '快速配送'}
              </h3>
              <p className="text-gray-600">
                {language === 'en' && 'Get your orders delivered within 24-48 hours'}
                {language === 'sw' && 'Pata oda yako ndani ya masaa 24-48'}
                {language === 'zh' && '24-48小时内送达'}
              </p>
            </div>
            <div>
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-xl font-bold mb-2">
                {language === 'en' && 'Fresh Products'}
                {language === 'sw' && 'Bidhaa Safi'}
                {language === 'zh' && '新鲜产品'}
              </h3>
              <p className="text-gray-600">
                {language === 'en' && 'All products are fresh from local farms'}
                {language === 'sw' && 'Bidhaa zote ni safi kutoka mashamba'}
                {language === 'zh' && '所有产品均来自当地农场'}
              </p>
            </div>
            <div>
              <div className="text-4xl mb-4">💳</div>
              <h3 className="text-xl font-bold mb-2">
                {language === 'en' && 'M-Pesa Payment'}
                {language === 'sw' && 'Malipo ya M-Pesa'}
                {language === 'zh' && 'M-Pesa支付'}
              </h3>
              <p className="text-gray-600">
                {language === 'en' && 'Pay securely with M-Pesa mobile money'}
                {language === 'sw' && 'Lipa kwa usalama na M-Pesa'}
                {language === 'zh' && '使用M-Pesa安全支付'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Preview */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">
            {language === 'en' ? 'From the Blog' : language === 'sw' ? 'Kutoka Bloguni' : '博客文章'}
          </h2>
          <Link href="/blog" className="flex items-center gap-1 text-primary-600 font-medium hover:underline">
            {language === 'en' ? 'View all' : language === 'sw' ? 'Ona zote' : '查看全部'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {blogPosts.slice(0, 3).map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group bg-white rounded-xl overflow-hidden shadow hover:shadow-lg transition-shadow">
              <div className="relative h-44 overflow-hidden">
                <Image src={post.image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
              </div>
              <div className="p-4">
                <span className="text-xs font-bold text-primary-600 uppercase tracking-wider">{post.category}</span>
                <h3 className="font-bold mt-1 mb-2 group-hover:text-primary-600 transition-colors leading-snug line-clamp-2">{post.title}</h3>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="h-3 w-3" />{post.readTime} min read
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
