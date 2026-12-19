import React from 'react';

export function StatCard({ title, value, detail }) {
  return (
    <div className="stat">
      <small>{title}</small>
      <b>{value}</b>
      {detail && <span>{detail}</span>}
    </div>
  );
}
