'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useLanguageStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const { language } = useLanguageStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error(
        language === 'en' ? 'Passwords do not match' :
        language === 'sw' ? 'Nywila hazilingani' :
        '密码不匹配'
      );
      return;
    }

    setLoading(true);

    try {
      await authApi.register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });

      toast.success(
        language === 'en' ? 'Registration successful! Please login.' :
        language === 'sw' ? 'Usajili umefanikiwa! Tafadhali ingia.' :
        '注册成功！请登录。'
      );
      router.push('/login');
    } catch (error: any) {
      toast.error(
        error.response?.data?.error?.message ||
        (language === 'en' ? 'Registration failed' :
         language === 'sw' ? 'Usajili umeshindikana' :
         '注册失败')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">
            {language === 'en' && 'Create Account'}
            {language === 'sw' && 'Fungua Akaunti'}
            {language === 'zh' && '创建账户'}
          </h1>
          <p className="text-gray-600 mt-2">
            {language === 'en' && 'Join Kenya Farm today'}
            {language === 'sw' && 'Jiunge na Kenya Farm leo'}
            {language === 'zh' && '立即加入Kenya Farm'}
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'en' && 'Full Name'}
                {language === 'sw' && 'Jina Kamili'}
                {language === 'zh' && '全名'}
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'en' && 'Email'}
                {language === 'sw' && 'Barua pepe'}
                {language === 'zh' && '电子邮件'}
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'en' && 'Phone Number'}
                {language === 'sw' && 'Nambari ya Simu'}
                {language === 'zh' && '电话号码'}
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input"
                placeholder="+254700000000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'en' && 'Password'}
                {language === 'sw' && 'Nywila'}
                {language === 'zh' && '密码'}
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'en' && 'Confirm Password'}
                {language === 'sw' && 'Thibitisha Nywila'}
                {language === 'zh' && '确认密码'}
              </label>
              <input
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn btn-primary"
            >
              {loading ? (
                language === 'en' ? 'Creating account...' :
                language === 'sw' ? 'Inafungua akaunti...' :
                '创建账户中...'
              ) : (
                language === 'en' ? 'Register' :
                language === 'sw' ? 'Jisajili' :
                '注册'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {language === 'en' && 'Already have an account? '}
              {language === 'sw' && 'Una akaunti tayari? '}
              {language === 'zh' && '已有账户？'}
              <Link href="/login" className="text-primary-600 font-medium hover:underline">
                {language === 'en' && 'Login'}
                {language === 'sw' && 'Ingia'}
                {language === 'zh' && '登录'}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
