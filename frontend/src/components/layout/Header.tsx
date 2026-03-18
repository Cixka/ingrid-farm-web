'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, User, Search, Menu, Globe, X } from 'lucide-react';
import { useAuthStore, useCartStore, useLanguageStore } from '@/lib/store';
import { useState } from 'react';
import { CATEGORIES } from '@/lib/mockProducts';

export default function Header() {
  const { user, clearAuth } = useAuthStore();
  const { items } = useCartStore();
  const { language, setLanguage } = useLanguageStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showMobile, setShowMobile] = useState(false);

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    clearAuth();
    window.location.href = '/';
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 flex-shrink-0">
            <Image
              src="/ingrid-logo.png"
              alt="INGRIDGREEN LIMITED"
              width={110}
              height={36}
              className="object-contain"
              priority
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="leading-tight">
              <span className="text-base font-bold text-primary-600 block">INGRIDGREEN</span>
              <span className="text-xs text-gray-500 tracking-widest">LIMITED</span>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-xl mx-6">
            <form
              className="relative w-full"
              onSubmit={(e) => {
                e.preventDefault();
                const q = (e.currentTarget.elements.namedItem('q') as HTMLInputElement).value.trim();
                if (q) window.location.href = `/products?search=${encodeURIComponent(q)}`;
              }}
            >
              <input
                name="q"
                type="text"
                placeholder={
                  language === 'en' ? 'Search products...' :
                  language === 'zh' ? '搜索产品...' : 'Tafuta bidhaa...'
                }
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button type="submit" className="absolute left-3 top-2.5">
                <Search className="h-5 w-5 text-gray-400 hover:text-primary-600" />
              </button>
            </form>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-5">
            <Link href="/products" className="hover:text-primary-600 font-medium">
              {language === 'en' ? 'Products' : language === 'sw' ? 'Bidhaa' : '产品'}
            </Link>
            <Link href="/blog" className="hover:text-primary-600 font-medium">
              {language === 'en' ? 'Blog' : language === 'sw' ? 'Blogu' : '博客'}
            </Link>

            {/* Language Toggle EN <-> ZH */}
            <button
              onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
              className="flex items-center space-x-1 border border-gray-300 rounded-full px-3 py-1 hover:border-primary-500 hover:text-primary-600 transition text-sm font-medium"
            >
              <Globe className="h-4 w-4" />
              <span>{language === 'zh' ? 'English' : '中文'}</span>
            </button>

            {/* Cart */}
            <Link href="/cart" className="relative hover:text-primary-600">
              <ShoppingCart className="h-6 w-6" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button onClick={() => setShowMenu(!showMenu)} className="flex items-center space-x-2 hover:text-primary-600">
                  <User className="h-6 w-6" />
                  <span className="text-sm">{user.name}</span>
                </button>
                {showMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                    <Link href="/profile" className="block px-4 py-2 hover:bg-gray-100">
                      {language === 'en' ? 'Profile' : language === 'sw' ? 'Wasifu' : '个人资料'}
                    </Link>
                    <Link href="/orders" className="block px-4 py-2 hover:bg-gray-100">
                      {language === 'en' ? 'My Orders' : language === 'sw' ? 'Oda Zangu' : '我的订单'}
                    </Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600">
                      {language === 'en' ? 'Logout' : language === 'sw' ? 'Toka' : '登出'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="btn btn-primary text-sm">
                {language === 'en' ? 'Login' : language === 'sw' ? 'Ingia' : '登录'}
              </Link>
            )}
          </nav>

          {/* Mobile: lang + cart + menu */}
          <div className="md:hidden flex items-center space-x-3">
            {/* Language toggle on mobile */}
            <button
              onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
              className="flex items-center space-x-1 text-gray-700"
            >
              <Globe className="h-5 w-5" />
              <span className="text-xs font-semibold">{language === 'zh' ? 'EN' : '中文'}</span>
            </button>
            <Link href="/cart" className="relative">
              <ShoppingCart className="h-6 w-6" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>
            <button onClick={() => setShowMobile(!showMobile)}>
              {showMobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobile && (
        <div className="md:hidden bg-white border-t px-4 py-4 space-y-3">
          <Link href="/products" className="block font-medium" onClick={() => setShowMobile(false)}>
            {language === 'en' ? 'All Products' : language === 'sw' ? 'Bidhaa Zote' : '所有产品'}
          </Link>
          {CATEGORIES.slice(0, 6).map(cat => (
            <Link key={cat.slug} href={`/products?category=${cat.slug}`} className="block text-gray-600" onClick={() => setShowMobile(false)}>
              {cat.icon} {language === 'en' ? cat.name_en : language === 'sw' ? cat.name_sw : cat.name_zh}
            </Link>
          ))}
          <div className="flex space-x-3 pt-2">
            {[['en','EN'],['sw','SW'],['zh','中文']].map(([code, label]) => (
              <button key={code} onClick={() => setLanguage(code as any)}
                className={`px-3 py-1 rounded border text-sm ${language === code ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300'}`}
              >{label}</button>
            ))}
          </div>
          {!user && (
            <Link href="/login" className="btn btn-primary block text-center" onClick={() => setShowMobile(false)}>
              {language === 'en' ? 'Login' : language === 'sw' ? 'Ingia' : '登录'}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
