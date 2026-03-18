'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useLanguageStore } from '@/lib/store';

export default function Footer() {
  const { language } = useLanguageStore();
  const l = (en: string, sw: string, zh: string) =>
    language === 'en' ? en : language === 'sw' ? sw : zh;

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="mb-4">
              <Image
                src="/ingrid-logo.png"
                alt="INGRIDGREEN LIMITED"
                width={160}
                height={52}
                className="object-contain brightness-0 invert"
              />
            </div>
            <p className="text-gray-400 text-sm">
              {l(
                'Fresh farm products, authentic Chinese food & more — delivered across Kenya.',
                'Bidhaa safi za shamba, chakula cha Kichina na zaidi — zinafikishwa Kenya nzima.',
                '新鲜农产品、正宗中国食品及更多 — 配送至肯尼亚各地。'
              )}
            </p>
            <div className="mt-4 flex space-x-3">
              <span className="bg-primary-600 text-white text-xs px-2 py-1 rounded">500+ Products</span>
              <span className="bg-primary-600 text-white text-xs px-2 py-1 rounded">M-Pesa</span>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-4">{l('Shop', 'Nunua', '购物')}</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              {[
                ['vegetables', 'Vegetables', 'Mboga', '蔬菜'],
                ['fruits', 'Fruits', 'Matunda', '水果'],
                ['grains', 'Grains & Nuts', 'Nafaka', '谷物坚果'],
                ['sauces', 'Chinese Sauces', 'Mchuzi wa Kichina', '中国酱料'],
                ['noodles', 'Noodles', 'Tambi', '面条'],
                ['meat', 'Meat & Seafood', 'Nyama', '肉类'],
                ['dairy', 'Dairy & Eggs', 'Maziwa', '乳制品'],
                ['spices', 'Spices', 'Viungo', '香料'],
              ].map(([slug, en, sw, zh]) => (
                <li key={slug}>
                  <Link href={`/products?category=${slug}`} className="hover:text-white">
                    {l(en, sw, zh)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">{l('Customer Service', 'Huduma kwa Wateja', '客户服务')}</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link href="/contact" className="hover:text-white">{l('Contact Us', 'Wasiliana Nasi', '联系我们')}</Link></li>
              <li><Link href="/faq" className="hover:text-white">{l('FAQ', 'Maswali', '常见问题')}</Link></li>
              <li><Link href="/shipping" className="hover:text-white">{l('Shipping Info', 'Usafirishaji', '配送信息')}</Link></li>
              <li><Link href="/returns" className="hover:text-white">{l('Returns Policy', 'Kurudisha', '退货政策')}</Link></li>
              <li><Link href="/orders" className="hover:text-white">{l('Track Order', 'Fuatilia Oda', '追踪订单')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">{l('Contact', 'Mawasiliano', '联系方式')}</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>📞 +254 700 000 000</li>
              <li>📧 info@ingridgreen.co.ke</li>
              <li>📍 Nairobi, Kenya</li>
              <li className="pt-2">
                <span className="text-gray-500">{l('Business Hours:', 'Masaa ya Biashara:', '营业时间:')}</span><br />
                Mon–Sat: 7am – 8pm
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} INGRIDGREEN LIMITED. {l('All rights reserved.', 'Haki zote zimehifadhiwa.', '版权所有。')}</p>
        </div>
      </div>
    </footer>
  );
}
