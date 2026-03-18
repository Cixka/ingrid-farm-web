'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useLanguageStore, useAuthStore } from '@/lib/store';
import { User, Package } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const { language } = useLanguageStore();
  const { user, setAuth, clearAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    setForm({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.updateProfile(form);
      const updated = res.data.data;
      const token = localStorage.getItem('token') || '';
      setAuth(updated, token);
      toast.success(language === 'en' ? 'Profile updated!' : language === 'sw' ? 'Wasifu umesasishwa!' : '个人资料已更新！');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    router.push('/');
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {language === 'en' && 'My Profile'}
        {language === 'sw' && 'Wasifu Wangu'}
        {language === 'zh' && '我的资料'}
      </h1>

      <div className="space-y-6">
        {/* Profile Form */}
        <div className="card">
          <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
            <User className="h-5 w-5 text-primary-600" />
            <span>
              {language === 'en' && 'Personal Information'}
              {language === 'sw' && 'Taarifa za Kibinafsi'}
              {language === 'zh' && '个人信息'}
            </span>
          </h2>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {language === 'en' ? 'Full Name' : language === 'sw' ? 'Jina Kamili' : '全名'}
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {language === 'en' ? 'Email' : language === 'sw' ? 'Barua pepe' : '电子邮件'}
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {language === 'en' ? 'Phone' : language === 'sw' ? 'Simu' : '电话'}
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input"
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading
                ? (language === 'en' ? 'Saving...' : language === 'sw' ? 'Inahifadhi...' : '保存中...')
                : (language === 'en' ? 'Save Changes' : language === 'sw' ? 'Hifadhi Mabadiliko' : '保存更改')}
            </button>
          </form>
        </div>

        {/* Quick Links */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">
            {language === 'en' ? 'Quick Links' : language === 'sw' ? 'Viungo vya Haraka' : '快速链接'}
          </h2>
          <div className="space-y-2">
            <Link href="/orders" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
              <Package className="h-5 w-5 text-primary-600" />
              <span>{language === 'en' ? 'My Orders' : language === 'sw' ? 'Oda Zangu' : '我的订单'}</span>
            </Link>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full btn border-2 border-red-500 text-red-500 hover:bg-red-50"
        >
          {language === 'en' ? 'Logout' : language === 'sw' ? 'Toka' : '登出'}
        </button>
      </div>
    </div>
  );
}
