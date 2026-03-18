'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useLanguageStore } from '@/lib/store';
import { CATEGORIES } from '@/lib/mockProducts';

export default function Categories() {
  const { language } = useLanguageStore();

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <h2 className="text-3xl font-bold mb-8">
        {language === 'en' && 'Shop by Category'}
        {language === 'sw' && 'Nunua kwa Aina'}
        {language === 'zh' && '按类别购物'}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={`/products?category=${cat.slug}`}
            className="group rounded-xl overflow-hidden shadow hover:shadow-lg transition-shadow bg-white"
          >
            <div className="relative h-24 w-full overflow-hidden">
              <Image
                src={cat.image}
                alt={cat.name_en}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                unoptimized
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
            </div>
            <div className="p-2 text-center">
              <h3 className="font-semibold text-xs leading-tight">
                {language === 'en' ? cat.name_en : language === 'sw' ? cat.name_sw : cat.name_zh}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
