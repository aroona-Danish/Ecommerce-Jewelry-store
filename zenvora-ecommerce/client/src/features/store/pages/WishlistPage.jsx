import React from 'react';
import { Link } from 'react-router-dom';
import { Heading } from '../../../shared/components/Heading.jsx';
import { ProductGrid } from '../../catalog/components/ProductGrid.jsx';
import { useStore } from '../../../shared/context/StoreContext.jsx';

export function WishlistPage() {
  const { products, wishlist, catalogLoading } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id) && p.active);

  return (
    <main className="wrap">
      <Heading over="SAVED PIECES" title="Your wishlist" />
      <ProductGrid
        products={savedProducts}
        loading={catalogLoading}
        emptyText={
          <span>
            No saved pieces yet. <Link to="/shop">Browse the collection →</Link>
          </span>
        }
      />
    </main>
  );
}
