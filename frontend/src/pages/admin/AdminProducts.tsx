import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Product } from '@/types';

const CATEGORIES = [
  'Tents & Shelter',
  'Backpacks',
  'Cookware',
  'Apparel',
  'Footwear',
  'Accessories'
];

interface FormState {
  name: string;
  slug: string;
  description: string;
  category: string;
  price: string | number;
  image: string;
  stock: string | number;
  rating: number;
  featured: boolean;
}

const emptyForm: FormState = {
  name: '',
  slug: '',
  description: '',
  category: CATEGORIES[0],
  price: '',
  image: '',
  stock: '',
  rating: 4.5,
  featured: false
};

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  function loadProducts() {
    setLoading(true);
    api
      .getProducts({ limit: 50 })
      .then((data) => setProducts(data.products))
      .catch((err: any) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function slugify(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function startEdit(product: Product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description,
      category: product.category,
      price: product.price,
      image: product.image,
      stock: product.stock,
      rating: product.rating,
      featured: !!product.featured
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const payload = {
      ...form,
      slug: form.slug || slugify(form.name),
      price: Number(form.price),
      stock: Number(form.stock),
      rating: Number(form.rating)
    };

    try {
      if (editingId) {
        await api.updateProduct(editingId, payload, token);
      } else {
        await api.createProduct(payload, token);
      }
      resetForm();
      loadProducts();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    try {
      await api.deleteProduct(id, token);
      loadProducts();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="card" style={{ padding: 24, marginBottom: 32 }}>
        <h2 style={{ fontSize: 22, marginBottom: 20 }}>
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>
        {error && <p className="error-text" style={{ marginBottom: 16 }}>{error}</p>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="form-field">
            <label>Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Price ($)</label>
            <input
              type="number"
              step="0.01"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Stock</label>
            <input
              type="number"
              required
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ gridColumn: '1 / -1' }}>
            <label>Image URL</label>
            <input
              required
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div className="form-field" style={{ gridColumn: '1 / -1' }}>
            <label>Description</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Featured on homepage
          </label>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <button className="btn btn-primary">{editingId ? 'Save Changes' : 'Add Product'}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p style={{ color: 'var(--moss)' }}>Loading products...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {products.map((p) => (
            <div
              key={p._id}
              className="card"
              style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 14 }}
            >
              <img src={p.image} alt={p.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 4 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: 'var(--moss)' }}>
                  {p.category} &middot; <span className="price">${p.price.toFixed(2)}</span> &middot; {p.stock} in stock
                </div>
              </div>
              <button className="btn btn-outline" style={{ padding: '8px 14px' }} onClick={() => startEdit(p)}>
                Edit
              </button>
              <button
                className="btn btn-outline"
                style={{ padding: '8px 14px', borderColor: 'var(--blaze)' }}
                onClick={() => handleDelete(p._id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
