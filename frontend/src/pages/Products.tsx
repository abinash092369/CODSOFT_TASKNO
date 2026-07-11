import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/services/api';
import ProductCard from '@/features/products/components/ProductCard';
import FilterSidebar from '@/features/products/components/FilterSidebar';
import ProductGridSkeleton from '@/components/skeletons/ProductGridSkeleton';
import { Product } from '@/types';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filters = Object.fromEntries(searchParams.entries());

  useEffect(() => {
    api
      .getCategories()
      .then((data) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getProducts(filters)
      .then((data) => {
        setProducts(data.products);
        setMeta({ page: data.page, pages: data.pages, total: data.total });
      })
      .catch((err: any) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  function handleFilterChange(next: Record<string, string>) {
    const cleaned = Object.fromEntries(
      Object.entries(next).filter(([, v]) => v !== undefined && v !== '')
    );
    setSearchParams(cleaned);
  }

  function goToPage(page: number) {
    handleFilterChange({ ...filters, page: String(page) });
  }

  return (
    <div className="container" style={{ padding: '48px 24px 80px' }}>
      <div style={{ marginBottom: 32 }}>
        <span className="eyebrow">Full Catalog</span>
        <h1 style={{ fontSize: 40 }}>Shop All Gear</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 32 }}>
        <FilterSidebar categories={categories} filters={filters} onChange={handleFilterChange} />

        <div>
          {error && <p className="error-text">{error}</p>}
          {loading && <ProductGridSkeleton count={6} />}
          {!loading && !error && products.length === 0 && (
            <p style={{ color: 'var(--moss)' }}>No products match those filters. Try clearing some.</p>
          )}

          {!loading && !error && products.length > 0 && (
            <>
              <p style={{ color: 'var(--moss)', marginBottom: 16, fontSize: 14 }}>
                {meta.total} item{meta.total === 1 ? '' : 's'} found
              </p>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: 20
                }}
              >
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {meta.pages > 1 && (
                <div style={{ display: 'flex', gap: 8, marginTop: 32, justifyContent: 'center' }}>
                  {Array.from({ length: meta.pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => goToPage(p)}
                      className={p === meta.page ? 'btn btn-primary' : 'btn btn-outline'}
                      style={{ padding: '8px 14px' }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
