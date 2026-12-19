import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heading } from '../../../shared/components/Heading.jsx';
import { ProductGrid } from '../../catalog/components/ProductGrid.jsx';
import { useStore } from '../../../shared/context/StoreContext.jsx';

export function CategoryPage() {
  const { name } = useParams();
  const categoryName = decodeURIComponent(name);
  const { products, categories, catalogLoading } = useStore();
  const category = categories.find((c) => c.name === categoryName);
  const items = products.filter((p) => p.active && p.category === categoryName);

  return (
    <main className="wrap">
      <div className="breadcrumbs">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span>{categoryName}</span>
      </div>
      <Heading over="SHOP THE COLLECTION" title={categoryName} />
      {category?.subcategories?.length > 0 && (
        <div className="subcats">
          {category.subcategories.map((sub) => (
            <Link
              key={sub}
              to={`/shop?category=${encodeURIComponent(categoryName)}&sub=${encodeURIComponent(sub)}`}
            >
              {sub}
            </Link>
          ))}
        </div>
      )}
      <ProductGrid
        products={items}
        loading={catalogLoading}
        emptyText={`No pieces are currently listed under ${categoryName}. Explore our full collection in the shop.`}
      />
    </main>
  );
}
