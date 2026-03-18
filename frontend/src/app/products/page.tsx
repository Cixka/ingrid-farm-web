'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/products/ProductCard';
import { useLanguageStore } from '@/lib/store';
import { getMockProductsByCategory, CATEGORIES } from '@/lib/mockProducts';

// Levenshtein edit distance for fuzzy matching
function editDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[m][n];
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const category = searchParams.get('category');
  const searchQuery = searchParams.get('search') || '';
  const { language } = useLanguageStore();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: category || '',
    search: searchQuery,
    minPrice: '',
    maxPrice: '',
    inStock: true,
  });

  useEffect(() => {
    setFilters(f => ({ ...f, category: category || '', search: searchQuery }));
  }, [category, searchQuery]);

  useEffect(() => {
    loadProducts();
  }, [filters]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      let results = getMockProductsByCategory(filters.category);

      if (filters.search) {
        const q = filters.search.toLowerCase().trim();

        // Score each product by how well it matches the query
        const scored = results.map(p => {
          const fields = [
            p.name_en.toLowerCase(),
            p.name_sw.toLowerCase(),
            p.name_zh,
            p.description_en.toLowerCase(),
            p.category.toLowerCase(),
          ];

          let score = 0;

          for (const field of fields) {
            // Exact contains match — highest score
            if (field.includes(q)) { score += 10; continue; }

            // Partial word match — check each word in query
            const words = q.split(/\s+/);
            for (const word of words) {
              if (word.length < 2) continue;
              if (field.includes(word)) score += 5;
              // Fuzzy: check if query word is within edit distance 2 of any field word
              for (const fw of field.split(/\s+/)) {
                if (editDistance(word, fw) <= 2) score += 3;
              }
            }
          }

          return { product: p, score };
        });

        // Keep only products with a positive score, sorted best first
        results = scored
          .filter(s => s.score > 0)
          .sort((a, b) => b.score - a.score)
          .map(s => s.product);
      }

      if (filters.minPrice) results = results.filter(p => p.price >= Number(filters.minPrice));
      if (filters.maxPrice) results = results.filter(p => p.price <= Number(filters.maxPrice));
      setProducts(results);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">
        {language === 'en' && 'All Products'}
        {language === 'sw' && 'Bidhaa Zote'}
        {language === 'zh' && '所有产品'}
      </h1>
      {filters.search && (
        <p className="text-gray-500 mb-6 text-sm">
          {language === 'zh' ? `搜索结果: "${filters.search}"` : `Results for "${filters.search}"`}
          <button onClick={() => setFilters(f => ({ ...f, search: '' }))} className="ml-2 text-primary-600 underline text-xs">
            {language === 'zh' ? '清除' : 'Clear'}
          </button>
        </p>
      )}

      <div className="grid md:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="md:col-span-1">
          <div className="card sticky top-20">
            <h2 className="font-bold text-lg mb-4">
              {language === 'en' && 'Filters'}
              {language === 'sw' && 'Chuja'}
              {language === 'zh' && '筛选'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  {language === 'en' && 'Category'}
                  {language === 'sw' && 'Aina'}
                  {language === 'zh' && '类别'}
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="input"
                >
                  <option value="">
                    {language === 'en' ? 'All Categories' : language === 'sw' ? 'Aina Zote' : '所有类别'}
                  </option>
                  {CATEGORIES.map(cat => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.icon} {language === 'en' ? cat.name_en : language === 'sw' ? cat.name_sw : cat.name_zh}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  {language === 'en' && 'Price Range (KES)'}
                  {language === 'sw' && 'Bei (KES)'}
                  {language === 'zh' && '价格范围 (KES)'}
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStock}
                    onChange={(e) => setFilters({ ...filters, inStock: e.target.checked })}
                    className="rounded"
                  />
                  <span>
                    {language === 'en' && 'In Stock Only'}
                    {language === 'sw' && 'Zinazopatikana Tu'}
                    {language === 'zh' && '仅显示有货'}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="md:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-24 sm:h-48 rounded-lg mb-2"></div>
                  <div className="bg-gray-200 h-3 rounded mb-1"></div>
                  <div className="bg-gray-200 h-3 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {language === 'en' && 'No products found'}
                {language === 'sw' && 'Hakuna bidhaa zilizopatikana'}
                {language === 'zh' && '未找到产品'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="bg-gray-200 h-10 w-48 rounded mb-8"></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {[...Array(9)].map((_, i) => (
              <div key={i}>
                <div className="bg-gray-200 h-24 sm:h-48 rounded-lg mb-2"></div>
                <div className="bg-gray-200 h-3 rounded mb-1"></div>
                <div className="bg-gray-200 h-3 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}
