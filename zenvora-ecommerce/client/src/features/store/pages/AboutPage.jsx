import React from 'react';
import { Link } from 'react-router-dom';
import { Heading } from '../../../shared/components/Heading.jsx';

export function AboutPage() {
  return (
    <main className="wrap narrow">
      <Heading
        over="OUR POINT OF VIEW"
        title="Modern. Distinctive. Premium."
        desc="Zenvora is made for the confidence that comes from expressing your own style."
      />
      <h2 className="center">Wear Your Confidence.</h2>
      <p className="about-copy">
        We believe jewelry is more than an accessory. It is a detail that reflects your
        individuality, marks your moments, and helps you feel like yourself. Every Zenvora piece
        balances modern minimalism with timeless warmth—crafted for daily wear and unforgettable
        occasions alike.
      </p>
      <div className="center">
        <Link className="btn" to="/shop">
          EXPLORE THE COLLECTION →
        </Link>
      </div>
    </main>
  );
}
