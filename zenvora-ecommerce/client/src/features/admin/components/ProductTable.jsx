import React from 'react';
import { formatCurrency } from '../../../shared/lib/currency.js';

export function ProductTable({ products, onEdit, onDelete, onToggle }) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Material / Colour</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Visibility</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td className="admin-product-cell">
                <img src={product.image} alt="" />
                <span>
                  {product.name}
                  <small>{product.id}</small>
                </span>
              </td>
              <td>
                {product.category}
                <small>{product.subcategory || '—'}</small>
              </td>
              <td>
                {product.material}
                <small>{product.color || '—'}</small>
              </td>
              <td>{formatCurrency(product.price)}</td>
              <td>
                <span className={product.stock <= 5 ? 'low-stock-text' : ''}>
                  {product.stock}
                </span>
              </td>
              <td>
                <button
                  type="button"
                  className={`status-pill ${product.active ? 'active' : 'hidden'}`}
                  onClick={() => onToggle(product)}
                >
                  {product.active ? 'Active' : 'Hidden'}
                </button>
              </td>
              <td className="actions">
                <button type="button" onClick={() => onEdit(product)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="danger-text"
                  onClick={() => onDelete(product.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {products.length === 0 && (
        <p className="empty">No products yet. Use “Add product” to create your first item.</p>
      )}
    </div>
  );
}
