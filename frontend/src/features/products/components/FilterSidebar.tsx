interface FilterSidebarProps {
  categories: string[];
  filters: Record<string, string>;
  onChange: (filters: Record<string, string>) => void;
}

export default function FilterSidebar({ categories, filters, onChange }: FilterSidebarProps) {
  function toggleCategory(cat: string) {
    const current = filters.category ? filters.category.split(',') : [];
    const next = current.includes(cat) ? current.filter((c) => c !== cat) : [...current, cat];
    onChange({ ...filters, category: next.join(','), page: '1' });
  }

  return (
    <aside className="card" style={{ padding: 20, height: 'fit-content' }}>
      <div style={{ marginBottom: 24 }}>
        <span className="eyebrow">Search</span>
        <div className="form-field" style={{ marginTop: 8, marginBottom: 0 }}>
          <input
            type="text"
            placeholder="Find gear..."
            value={filters.search || ''}
            onChange={(e) => onChange({ ...filters, search: e.target.value, page: '1' })}
          />
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <span className="eyebrow">Category</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
          {categories.map((cat) => {
            const checked = (filters.category || '').split(',').includes(cat);
            return (
              <label
                key={cat}
                style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}
              >
                <input type="checkbox" checked={checked} onChange={() => toggleCategory(cat)} />
                {cat}
              </label>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <span className="eyebrow">Price range</span>
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice || ''}
              onChange={(e) => onChange({ ...filters, minPrice: e.target.value, page: '1' })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice || ''}
              onChange={(e) => onChange({ ...filters, maxPrice: e.target.value, page: '1' })}
            />
          </div>
        </div>
      </div>

      <div>
        <span className="eyebrow">Sort by</span>
        <div className="form-field" style={{ marginTop: 8, marginBottom: 0 }}>
          <select
            value={filters.sort || ''}
            onChange={(e) => onChange({ ...filters, sort: e.target.value, page: '1' })}
          >
            <option value="">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="name">Name: A-Z</option>
          </select>
        </div>
      </div>

      <button
        className="btn btn-outline"
        style={{ width: '100%', marginTop: 20 }}
        onClick={() => onChange({ page: '1' })}
      >
        Clear filters
      </button>
    </aside>
  );
}
