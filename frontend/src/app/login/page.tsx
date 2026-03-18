'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuthStore, useLanguageStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { language } = useLanguageStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authApi.login(formData);
      const { user, token } = response.data.data;
      
      setAuth(user, token);
      toast.success(
        language === 'en' ? 'Login successful!' :
        language === 'sw' ? 'Umeingia kikamilifu!' :
        '登录成功！'
      );
      router.push('/');
    } catch (error: any) {
      toast.error(
        error.response?.data?.error?.message ||
        (language === 'en' ? 'Login failed' :
         language === 'sw' ? 'Kuingia kumeshindikana' :
         '登录失败')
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
            {language === 'en' && 'Welcome Back'}
            {language === 'sw' && 'Karibu Tena'}
            {language === 'zh' && '欢迎回来'}
          </h1>
          <p className="text-gray-600 mt-2">
            {language === 'en' && 'Login to your account'}
            {language === 'sw' && 'Ingia kwenye akaunti yako'}
            {language === 'zh' && '登录您的账户'}
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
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
                placeholder="your@email.com"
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
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn btn-primary"
            >
              {loading ? (
                language === 'en' ? 'Logging in...' :
                language === 'sw' ? 'Inaingia...' :
                '登录中...'
              ) : (
                language === 'en' ? 'Login' :
                language === 'sw' ? 'Ingia' :
                '登录'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {language === 'en' && "Don't have an account? "}
              {language === 'sw' && 'Huna akaunti? '}
              {language === 'zh' && '没有账户？'}
              <Link href="/register" className="text-primary-600 font-medium hover:underline">
                {language === 'en' && 'Register'}
                {language === 'sw' && 'Jisajili'}
                {language === 'zh' && '注册'}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
