import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Heading } from '../../../shared/components/Heading.jsx';
import { ProductGrid } from '../../catalog/components/ProductGrid.jsx';
import { useStore } from '../../../shared/context/StoreContext.jsx';

const categoryImages = {
  Anklets: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=600&auto=format&fit=crop&q=85',
  Chains: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=85',
  Earrings: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=85',
  Rings: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=85',
  Pendants: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&auto=format&fit=crop&q=85',
  Bracelets: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&auto=format&fit=crop&q=85',
  'Jewelry Sets': 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=85',
  'Bridal Collection': 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600&auto=format&fit=crop&q=85',
  Bangles: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=85',
  'Hair Accessories': 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop&q=85',
  'Nose Pins': 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=600&auto=format&fit=crop&q=85',
  Watches: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=85'
};

export function HomePage() {
  const { products, categories, catalogLoading } = useStore();
  const active = products.filter((product) => product.active);

  return (
    <>
      <section className="hero">
        <div>
          <small>THE ART OF EVERYDAY ELEGANCE</small>
          <h1>
            Wear Your
            <br />
            <i>Confidence.</i>
          </h1>
          <p>Modern details. Distinctive style. Premium pieces made to feel like you.</p>
          <div className="hero-actions">
            <Link className="btn light" to="/shop">
              EXPLORE COLLECTION →
            </Link>
            <Link className="btn hero-ghost" to="/shop?best=1">
              BEST SELLERS
            </Link>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div>
          <Sparkles size={16} />
          <span>Curated Premium Finishes</span>
        </div>
        <div>
          <Truck size={16} />
          <span>Free Shipping Over Rs. 5,000</span>
        </div>
        <div>
          <ShieldCheck size={16} />
          <span>Instant Order Email Confirmation</span>
        </div>
      </section>

      <main className="wrap">
        <Heading
          over="CURATED FOR YOU"
          title="Shop by category"
          desc="Find the details that make your look yours."
        />
        <div className="categories">
          {categories.map((category) => {
            const count = active.filter((p) => p.category === category.name).length;
            return (
              <Link
                className="category-card"
                to={`/category/${encodeURIComponent(category.name)}`}
                key={category.name}
              >
                <img
                  src={category.image || categoryImages[category.name] || categoryImages['Jewelry Sets']}
                  alt={`${category.name} jewelry`}
                  loading="lazy"
                />
                <span className="category-shade" />
                <div className="category-copy">
                  <b>{category.name}</b>
                  <small>
                    {count > 0 ? `${count} PIECE${count > 1 ? 'S' : ''} · ` : ''}EXPLORE →
                  </small>
                </div>
              </Link>
            );
          })}
        </div>

        <Heading over="MOST LOVED" title="Best sellers" />
        <ProductGrid products={active.filter((p) => p.bestseller)} loading={catalogLoading} />
        <div className="center">
          <Link className="btn" to="/shop?best=1">
            VIEW ALL BEST SELLERS →
          </Link>
        </div>

        <section className="story">
          <small>THE ZENVORA EDIT</small>
          <h2>Details that define you.</h2>
          <p>
            From delicate everyday essentials to statement-making occasion pieces, discover jewelry
            that moves with your mood.
          </p>
          <Link to="/shop">DISCOVER ZENVORA →</Link>
        </section>

        <Heading over="THE COLLECTION" title="Featured pieces" />
        <ProductGrid products={active.filter((p) => p.featured)} loading={catalogLoading} />

        <section className="craft-pillars">
          <div className="pillar-card">
            <Award size={20} />
            <h3>Skin-Friendly Finishes</h3>
            <p>Thoughtfully selected stainless steel, gold-plated, and pearl-inspired accents for comfortable all-day wear.</p>
          </div>
          <div className="pillar-card">
            <Truck size={20} />
            <h3>Signature Packaging</h3>
            <p>Each piece arrives neatly cushioned in a protective Zenvora box ready for gifting or safekeeping.</p>
          </div>
          <div className="pillar-card">
            <ShieldCheck size={20} />
            <h3>Verified Order Updates</h3>
            <p>Receive instant itemized email confirmation on checkout and automatic tracking updates at every step.</p>
          </div>
        </section>
      </main>
    </>
  );
}
