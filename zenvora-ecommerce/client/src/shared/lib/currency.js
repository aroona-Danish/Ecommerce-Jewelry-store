export const formatCurrency = (value) =>
  `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;

export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 250;
