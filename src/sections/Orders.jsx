import { useState } from 'react';
import Table from '../components/Table';
import ReceiptButton from '../components/ReceiptButton';
import { api } from '../lib/api';
import { DELETE_PASSWORD } from '../config';
import { matchesTerm, money, ORDER_STATUSES, STATUS_CLASS } from '../lib/format';

const FILTERS = [
  ['ALL', 'All'], ['Pending', 'Pending'], ['Confirm order', 'Confirmed'], ['Ordered', 'Ordered'],
  ['In China', 'In China'], ['Arrived Khmer', 'Arrived Khmer'], ['Will be send to you', 'Will Send'], ['Cancelled', 'Cancelled'],
];

function Items({ items }) {
  if (!items) return 'No items';
  try {
    return JSON.parse(items).map((item, i) => <div key={i}>• {item.name} <strong>(x{item.quantity})</strong></div>);
  } catch (e) {
    return items;
  }
}

// A map link when the address contains a URL ('http...', 'GPS: http...', etc.)
function Address({ address }) {
  const url = (address || '').match(/(https?:\/\/[^\s]+)/);
  if (!url) return address || '-';
  return (
    <a href={encodeURI(url[1])} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>🗺️ Map</a>
  );
}

export default function Orders({ orders, search, toast, onViewReceipt }) {
  const [filter, setFilter] = useState('ALL');

  const rows = orders.data && [...orders.data].reverse().filter((o) =>
    (filter === 'ALL' || (o.status || 'Pending').toLowerCase() === filter.toLowerCase())
    && matchesTerm(search, o.orderId, o.name, o.phone, o.userId));

  const changeStatus = async (orderId, status) => {
    try {
      const { result } = await api(`/order/${encodeURIComponent(orderId)}/status`, { method: 'PUT', json: { CurrentStatus: status } });
      if (result.status !== 'success') return toast('Failed to update status', 'error');
      toast(`Order #${orderId} updated to "${status}"!`);
      return orders.load();
    } catch (err) {
      return toast('Error updating status', 'error');
    }
  };

  const remove = async (orderId) => {
    if (!window.confirm(`Are you sure you want to delete Order #${orderId}?`)) return undefined;
    if (window.prompt('Enter admin security password:') !== DELETE_PASSWORD) {
      return toast('Incorrect password. Action cancelled.', 'error');
    }
    try {
      const { result } = await api(`/order/${encodeURIComponent(orderId)}`, { method: 'DELETE' });
      if (result.status !== 'success') return toast('Delete failed', 'error');
      toast(`Order #${orderId} deleted.`);
      return orders.load();
    } catch (err) {
      return toast('Error deleting order', 'error');
    }
  };

  return (
    <>
      <div className="filters-toolbar">
        <div className="status-pills" id="order-status-filters">
          {FILTERS.map(([value, label]) => (
            <button key={value} className={`status-pill ${filter === value ? 'active' : ''}`} onClick={() => setFilter(value)}>{label}</button>
          ))}
        </div>
        <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }} id="orders-count-indicator">
          {rows ? `${rows.length} of ${orders.list.length} orders` : 'Showing all orders'}
        </div>
      </div>

      <div className="modern-table-card">
        <Table
        bodyId="orders-tbody"
          headers={['Order ID', 'Customer', 'Phone', 'Address', 'Items Ordered', 'Note', 'Total', 'Receipt', 'Status', 'Action']}
          rows={rows}
          loading="Loading orders database..."
          error={orders.error && `Failed to connect to orders API (${orders.error})`}
          empty="No orders found."
          renderRow={(order) => {
            const status = order.status || 'Pending';
            return (
              <tr>
                <td style={{ fontWeight: 700, color: '#2563eb' }}>{order.orderId || '-'}</td>
                <td style={{ fontWeight: 600 }}>{order.name || '-'}</td>
                <td>{order.phone || '-'}</td>
                <td style={{ maxWidth: 160, wordBreak: 'break-all', fontSize: 12 }}><Address address={order.address} /></td>
                <td style={{ fontSize: 12, lineHeight: 1.4 }}><Items items={order.items} /></td>
                <td style={{ color: '#ea580c', fontSize: 12 }}>{order.note || '-'}</td>
                <td style={{ fontWeight: 800, color: '#16a34a' }}>
                  {money(order.total)}
                  {order.promoCode && (
                    <div style={{ fontSize: 11, color: '#059669', fontWeight: 600, marginTop: 2 }}>🎟️ {order.promoCode} (-{money(order.discountAmount)})</div>
                  )}
                </td>
                <td><ReceiptButton receipt={order.receipt} onView={onViewReceipt} /></td>
                <td>
                  <select className={`status-select ${STATUS_CLASS[status] || 'status-Pending'}`} value={status}
                    onChange={(e) => changeStatus(order.orderId, e.target.value)}>
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td><button className="btn-delete-sm" onClick={() => remove(order.orderId)}>Delete</button></td>
              </tr>
            );
          }}
        />
      </div>
    </>
  );
}
