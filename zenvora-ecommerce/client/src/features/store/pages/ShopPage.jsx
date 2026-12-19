import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { Heading } from '../../../shared/components/Heading.jsx';
import { ProductGrid } from '../../catalog/components/ProductGrid.jsx';
import { useStore } from '../../../shared/context/StoreContext.jsx';

export function ShopPage() {
  const { products, categories, catalogLoading } = useStore();
  const [params, setParams] = useSearchParams();

  const [query, setQuery] = useState(params.get('q') || '');
  const [category, setCategory] = useState(params.get('category') || 'All');
  const [subcategory, setSubcategory] = useState(params.get('sub') || 'All');
  const [material, setMaterial] = useState('All');
  const [sort, setSort] = useState('featured');
  const bestOnly = params.get('best') === '1';

  useEffect(() => {
    setQuery(params.get('q') || '');
    setCategory(params.get('category') || 'All');
    setSubcategory(params.get('sub') || 'All');
  }, [params]);

  const materials = useMemo(() => {
    const unique = new Set(products.map((p) => p.material).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          p.active &&
          (!bestOnly || p.bestseller) &&
          (category === 'All' || p.category === category) &&
          (subcategory === 'All' || p.subcategory === subcategory) &&
          (material === 'All' || p.material === material) &&
          (!q ||
            `${p.name} ${p.category} ${p.subcategory || ''} ${p.material} ${p.color || ''} ${p.id}`
              .toLowerCase()
              .includes(q))
      )
      .sort((a, b) =>
        sort === 'price-low'
          ? a.price - b.price
          : sort === 'price-high'
          ? b.price - a.price
          : sort === 'name'
          ? a.name.localeCompare(b.name)
          : Number(b.featured) - Number(a.featured)
      );
  }, [products, bestOnly, category, subcategory, material, query, sort]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setSubcategory('All');
    setMaterial('All');
    setSort('featured');
    setParams({});
  };

  const chips = [];
  if (bestOnly) chips.push({ label: 'Best Sellers', clear: () => setParams({}) });
  if (query.trim()) chips.push({ label: `Search: "${query.trim()}"`, clear: () => setQuery('') });
  if (category !== 'All') {
    chips.push({
      label: `Category: ${category}`,
      clear: () => {
        setCategory('All');
        setSubcategory('All');
      }
    });
  }
  if (subcategory !== 'All') {
    chips.push({ label: `Subcategory: ${subcategory}`, clear: () => setSubcategory('All') });
  }
  if (material !== 'All') {
    chips.push({ label: `Material: ${material}`, clear: () => setMaterial('All') });
  }

  return (
    <main className="wrap">
      <Heading
        over="THE ZENVORA EDIT"
        title={bestOnly ? 'Best sellers' : 'Shop all pieces'}
        desc="Crafted accents for everyday polish and special occasions."
      />

      <div className="toolbar">
        <input
          aria-label="Search products"
          placeholder="Search jewelry, material, SKU..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setSubcategory('All');
          }}
        >
          <option value="All">All categories</option>
          {categories.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by subcategory"
          value={subcategory}
          onChange={(e) => setSubcategory(e.target.value)}
        >
          <option value="All">All subcategories</option>
          {(categories.find((c) => c.name === category)?.subcategories || []).map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by material"
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
        >
          {materials.map((m) => (
            <option key={m} value={m}>
              {m === 'All' ? 'All materials' : m}
            </option>
          ))}
        </select>
        <select aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Featured</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <div className="shop-meta">
        <div className="filter-chips">
          {chips.map((chip) => (
            <button key={chip.label} type="button" className="filter-chip" onClick={chip.clear}>
              <span>{chip.label}</span>
              <X size={12} />
            </button>
          ))}
          {chips.length > 0 && (
            <button type="button" className="text-button" onClick={resetFilters}>
              Clear all
            </button>
          )}
        </div>
        <p className="result-count">{filtered.length} product(s)</p>
      </div>

      <ProductGrid products={filtered} loading={catalogLoading} />
    </main>
  );
}
