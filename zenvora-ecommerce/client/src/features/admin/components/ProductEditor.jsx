import React, { useState } from 'react';
import { Field } from '../../../shared/components/Field.jsx';

export function ProductEditor({ product, categories, onCancel, onSave, saving = false }) {
  const [form, setForm] = useState(
    product || {
      sku: `ZV${Date.now().toString().slice(-5)}`,
      name: '',
      category: categories[0]?.name || '',
      subcategory: '',
      material: 'Stainless Steel',
      color: 'Gold',
      price: '',
      compareAtPrice: '',
      stock: '10',
      image: '',
      description: '',
      active: true,
      featured: false,
      bestseller: false
    }
  );
  const [error, setError] = useState('');

  const update = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const selectedCategory = categories.find((item) => item.name === form.category);

  const submit = (event) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Enter a product name.');
    if (!form.image.trim()) return setError('Add a product image URL.');
    if (Number(form.price) <= 0) return setError('Price must be greater than zero.');
    if (Number(form.stock) < 0) return setError('Stock cannot be negative.');

    onSave({
      ...form,
      sku: (form.sku || form.id || '').trim().toUpperCase(),
      name: form.name.trim(),
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      stock: Number(form.stock)
    });
  };

  return (
    <form className="editor" onSubmit={submit}>
      <div className="editor-heading">
        <div>
          <small>CATALOGUE MANAGEMENT</small>
          <h2>{product ? 'Edit product' : 'Add new product'}</h2>
        </div>
        <button type="button" className="btn outline" onClick={onCancel}>
          CANCEL
        </button>
      </div>

      <div className="editorgrid">
        <Field label="Product name" value={form.name} onChange={(v) => update('name', v)} />
        <Field
          label="SKU"
          value={form.sku || form.id}
          onChange={(v) => update('sku', v)}
          disabled={Boolean(product)}
        />
        <label className="field">
          <span>Category</span>
          <select
            required
            value={form.category}
            onChange={(e) => {
              update('category', e.target.value);
              update('subcategory', '');
            }}
          >
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Subcategory</span>
          <select value={form.subcategory} onChange={(e) => update('subcategory', e.target.value)}>
            <option value="">None</option>
            {(selectedCategory?.subcategories || []).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Material</span>
          <select value={form.material} onChange={(e) => update('material', e.target.value)}>
            {[
              'Stainless Steel',
              'Gold Plated',
              'Silver Plated',
              'Alloy',
              'Pearl',
              'Mixed Material',
              'Other'
            ].map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Colour / finish</span>
          <select value={form.color} onChange={(e) => update('color', e.target.value)}>
            {['Gold', 'Silver', 'Black', 'Rose Gold', 'White', 'Multi-colour', 'Cream', 'Other'].map(
              (v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              )
            )}
          </select>
        </label>
        <Field
          label="Price (PKR)"
          type="number"
          min="1"
          value={form.price}
          onChange={(v) => update('price', v)}
        />
        <Field
          label="Compare at price (optional)"
          type="number"
          min="0"
          required={false}
          value={form.compareAtPrice ?? ''}
          onChange={(v) => update('compareAtPrice', v)}
        />
        <Field
          label="Stock quantity"
          type="number"
          min="0"
          value={form.stock}
          onChange={(v) => update('stock', v)}
        />
        <Field
          label="Product image URL"
          value={form.image}
          onChange={(v) => update('image', v)}
          placeholder="https://..."
        />
        <label className="field field-full">
          <span>Description</span>
          <textarea
            rows="4"
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Describe the product..."
          />
        </label>
      </div>

      {form.image && (
        <div className="image-preview">
          <img
            src={form.image}
            alt="Product preview"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <span>Image preview</span>
        </div>
      )}

      <div className="checks">
        <label>
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => update('active', e.target.checked)}
          />{' '}
          Visible in store
        </label>
        <label>
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => update('featured', e.target.checked)}
          />{' '}
          Featured product
        </label>
        <label>
          <input
            type="checkbox"
            checked={form.bestseller}
            onChange={(e) => update('bestseller', e.target.checked)}
          />{' '}
          Best seller
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      <button type="submit" className="btn" disabled={saving}>
        {saving ? 'SAVING...' : product ? 'UPDATE PRODUCT' : 'SAVE PRODUCT'}
      </button>
    </form>
  );
}
