export const money = (value) => '$' + parseFloat(value || 0).toFixed(2);
export const categoryName = (product) => product.type || product.category_name || '';

export const ORDER_STATUSES = [
  'Pending', 'Confirm order', 'Ordered', 'In China', 'Arrived Khmer', 'Will be send to you', 'Cancelled',
];

export const STATUS_CLASS = {
  'Pending': 'status-Pending',
  'Confirm order': 'status-ConfirmOrder',
  'Ordered': 'status-Ordered',
  'In China': 'status-InChina',
  'Arrived Khmer': 'status-ArrivedKhmer',
  'Will be send to you': 'status-WillBeSend',
  'Cancelled': 'status-Cancelled',
};

export const matchesTerm = (term, ...values) =>
  !term || values.some((value) => String(value || '').toLowerCase().includes(term));
