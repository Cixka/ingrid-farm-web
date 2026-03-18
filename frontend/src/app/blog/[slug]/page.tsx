'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { blogPosts, getBlogPost } from '@/lib/blogPosts';
import { Clock, ArrowLeft, ArrowRight, Send, Mail, MessageCircle, ThumbsUp } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';

interface Comment {
  id: string;
  name: string;
  message: string;
  date: string;
  likes: number;
}

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = getBlogPost(slug);

  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [commentSubmitted, setCommentSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      const data = await apiFetch(`/api/comments/${slug}`);
      setComments(data.data || []);
    } catch {
      // backend not running — load from localStorage
      const stored = localStorage.getItem(`comments_${slug}`);
      if (stored) setComments(JSON.parse(stored));
    } finally {
      setLoadingComments(false);
    }
  }, [slug]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const saveLocal = (updated: Comment[]) =>
    localStorage.setItem(`comments_${slug}`, JSON.stringify(updated));

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      const data = await apiFetch(`/api/comments/${slug}`, {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), message: message.trim() }),
      });
      const updated = [...comments, data.data];
      setComments(updated);
      saveLocal(updated);
    } catch {
      // fallback: save locally
      const newComment: Comment = {
        id: Date.now().toString(),
        name: name.trim(),
        message: message.trim(),
        date: new Date().toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' }),
        likes: 0,
      };
      const updated = [...comments, newComment];
      setComments(updated);
      saveLocal(updated);
    } finally {
      setName('');
      setMessage('');
      setSubmitting(false);
      setCommentSubmitted(true);
      setTimeout(() => setCommentSubmitted(false), 3000);
    }
  };

  const handleLike = async (id: string) => {
    try {
      await apiFetch(`/api/comments/${slug}/like/${id}`, { method: 'POST' });
    } catch { /* optimistic update only */ }
    const updated = comments.map((c) => c.id === id ? { ...c, likes: c.likes + 1 } : c);
    setComments(updated);
    saveLocal(updated);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Post not found</h1>
        <Link href="/blog" className="text-primary-600 hover:underline">← Back to Blog</Link>
      </div>
    );
  }

  const currentIndex = blogPosts.findIndex((p) => p.slug === slug);
  const prev = blogPosts[currentIndex - 1];
  const next = blogPosts[currentIndex + 1];

  const renderContent = (content: string) =>
    content.split('\n\n').map((block, i) => {
      if (block.startsWith('## '))
        return <h2 key={i} className="text-2xl font-bold mt-8 mb-3 text-gray-900">{block.replace('## ', '')}</h2>;
      if (block.startsWith('### '))
        return <h3 key={i} className="text-xl font-bold mt-6 mb-2 text-gray-800">{block.replace('### ', '')}</h3>;
      if (block.startsWith('- ')) {
        const items = block.split('\n').filter((l) => l.startsWith('- '));
        return (
          <ul key={i} className="list-disc list-inside space-y-1 my-3 text-gray-700">
            {items.map((item, j) => (
              <li key={j} dangerouslySetInnerHTML={{ __html: item.replace('- ', '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
            ))}
          </ul>
        );
      }
      return <p key={i} className="text-gray-700 leading-relaxed my-3"
        dangerouslySetInnerHTML={{ __html: block.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />;
    });

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link href="/blog" className="inline-flex items-center gap-2 text-primary-600 hover:underline mb-8 text-sm font-medium">
        <ArrowLeft className="h-4 w-4" /> Back to Blog
      </Link>

      <span className="text-xs font-bold text-primary-600 uppercase tracking-wider">{post.category}</span>
      <h1 className="text-3xl md:text-4xl font-bold mt-2 mb-4 leading-tight">{post.title}</h1>
      <div className="flex items-center gap-4 text-sm text-gray-400 mb-8">
        <span>{post.author}</span><span>·</span>
        <span>{post.date}</span><span>·</span>
        <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{post.readTime} min read</span>
      </div>

      <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden mb-10">
        <Image src={post.image} alt={post.title} fill className="object-cover" unoptimized />
      </div>

      <article>{renderContent(post.content)}</article>

      {/* Shop CTA */}
      <div className="mt-12 bg-primary-50 rounded-2xl p-6 text-center">
        <p className="text-lg font-bold mb-2">Ready to order fresh products?</p>
        <p className="text-gray-500 mb-4">500+ products delivered across Kenya. Pay with M-Pesa.</p>
        <Link href="/products" className="bg-primary-600 text-white inline-block px-8 py-3 rounded-lg font-bold hover:bg-primary-700 transition">
          Shop Now
        </Link>
      </div>

      {/* Newsletter */}
      <div className="mt-10 bg-gradient-to-r from-green-600 to-primary-600 rounded-2xl p-8 text-white">
        <div className="flex items-start gap-4">
          <div className="bg-white/20 rounded-full p-3 flex-shrink-0"><Mail className="h-6 w-6" /></div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-1">Subscribe to Our Mailing List</h3>
            <p className="text-green-100 text-sm mb-4">Weekly deals, farm updates, recipes & exclusive discounts — straight to your inbox.</p>
            {subscribed ? (
              <div className="bg-white/20 rounded-lg px-4 py-3 text-sm font-medium">🎉 You&apos;re subscribed! Welcome to the INGRIDGREEN family.</div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address" required
                  className="flex-1 px-4 py-2 rounded-lg text-gray-900 text-sm focus:outline-none" />
                <button type="submit" className="bg-white text-primary-700 px-5 py-2 rounded-lg font-bold text-sm hover:bg-gray-100 transition flex items-center gap-2">
                  <Send className="h-4 w-4" /> Subscribe
                </button>
              </form>
            )}
            <p className="text-green-200 text-xs mt-2">No spam. Unsubscribe anytime.</p>
          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <MessageCircle className="h-6 w-6 text-primary-600" />
          Comments ({comments.length})
        </h2>

        {loadingComments ? (
          <div className="space-y-3 mb-8">
            {[1,2].map(i => <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-20" />)}
          </div>
        ) : comments.length > 0 ? (
          <div className="space-y-4 mb-8">
            {comments.map((c) => (
              <div key={c.id} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-sm">{c.name}</span>
                  </div>
                  <span className="text-xs text-gray-400">{c.date}</span>
                </div>
                <p className="text-gray-700 text-sm mb-3">{c.message}</p>
                <button onClick={() => handleLike(c.id)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-primary-600 transition">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{c.likes} {c.likes === 1 ? 'like' : 'likes'}</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm mb-8">No comments yet. Be the first to share your thoughts!</p>
        )}

        {/* Comment form */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h3 className="font-bold mb-4">Leave a Comment</h3>
          {commentSubmitted && (
            <div className="bg-green-50 text-green-700 rounded-lg px-4 py-2 text-sm mb-4">✅ Your comment has been posted. Thank you!</div>
          )}
          <form onSubmit={handleComment} className="space-y-4">
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              placeholder="Your name" required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            <textarea value={message} onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your thoughts..." required rows={4}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
            <button type="submit" disabled={submitting}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold text-sm hover:bg-primary-700 transition flex items-center gap-2 disabled:opacity-60">
              <Send className="h-4 w-4" />
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        </div>
      </div>

      {/* Prev / Next */}
      <div className="flex justify-between mt-10 pt-8 border-t gap-4">
        {prev ? (
          <Link href={`/blog/${prev.slug}`} className="flex items-center gap-2 text-sm text-primary-600 hover:underline max-w-xs">
            <ArrowLeft className="h-4 w-4 flex-shrink-0" /><span className="line-clamp-2">{prev.title}</span>
          </Link>
        ) : <div />}
        {next && (
          <Link href={`/blog/${next.slug}`} className="flex items-center gap-2 text-sm text-primary-600 hover:underline max-w-xs text-right ml-auto">
            <span className="line-clamp-2">{next.title}</span><ArrowRight className="h-4 w-4 flex-shrink-0" />
          </Link>
        )}
      </div>
    </div>
  );
}
