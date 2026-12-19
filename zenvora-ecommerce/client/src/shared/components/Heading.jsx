import React from 'react';

export function Heading({ over, title, desc }) {
  return (
    <div className="heading">
      {over && <small>{over}</small>}
      <h2>{title}</h2>
      {desc && <p>{desc}</p>}
    </div>
  );
}
