'use client';

import Image from 'next/image';
import Link from 'next/link';
import { blogPosts } from '@/lib/blogPosts';
import { Clock, ArrowRight, Mail, Send } from 'lucide-react';
import { useState } from 'react';

export default function BlogPage() {
  const [featured, ...rest] = blogPosts;
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">INGRIDGREEN Blog</h1>
        <p className="text-gray-500 text-lg">Recipes, farming tips, nutrition guides & more</p>
      </div>

      {/* Featured post */}
      <Link href={`/blog/${featured.slug}`} className="group block mb-12">
        <div className="grid md:grid-cols-2 gap-0 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
          <div className="relative h-64 md:h-auto">
            <Image src={featured.image} alt={featured.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
          </div>
          <div className="bg-white p-8 flex flex-col justify-center">
            <span className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-3">{featured.category} · Featured</span>
            <h2 className="text-2xl font-bold mb-3 group-hover:text-primary-600 transition-colors">{featured.title}</h2>
            <p className="text-gray-500 mb-4">{featured.excerpt}</p>
            <div className="flex items-center justify-between text-sm text-gray-400">
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{featured.readTime} min read</span>
              <span>{featured.date}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Newsletter banner */}
      <div className="bg-gradient-to-r from-green-600 to-primary-600 rounded-2xl p-8 text-white mb-12 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-shrink-0 bg-white/20 rounded-full p-4">
          <Mail className="h-8 w-8" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-xl font-bold mb-1">Subscribe to Our Mailing List</h3>
          <p className="text-green-100 text-sm">Weekly deals, farm updates, seasonal recipes & exclusive discounts — straight to your inbox.</p>
        </div>
        <div className="w-full md:w-auto">
          {subscribed ? (
            <div className="bg-white/20 rounded-lg px-5 py-3 text-sm font-medium text-center">
              🎉 You&apos;re in! Welcome to INGRIDGREEN.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="px-4 py-2 rounded-lg text-gray-900 text-sm focus:outline-none w-56"
              />
              <button type="submit" className="bg-white text-primary-700 px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-100 transition flex items-center gap-1">
                <Send className="h-4 w-4" /> Join
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Rest of posts */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {rest.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="group bg-white rounded-xl overflow-hidden shadow hover:shadow-lg transition-shadow">
            <div className="relative h-48 overflow-hidden">
              <Image src={post.image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
            </div>
            <div className="p-5">
              <span className="text-xs font-bold text-primary-600 uppercase tracking-wider">{post.category}</span>
              <h3 className="font-bold text-lg mt-1 mb-2 group-hover:text-primary-600 transition-colors leading-snug">{post.title}</h3>
              <p className="text-gray-500 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{post.readTime} min read</span>
                <span className="flex items-center gap-1 text-primary-600 font-medium">Read more <ArrowRight className="h-3 w-3" /></span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
