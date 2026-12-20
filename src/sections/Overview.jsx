import Table from '../components/Table';
import ReceiptButton from '../components/ReceiptButton';
import { money, STATUS_CLASS } from '../lib/format';

export default function Overview({ orders, onViewAll, onViewReceipt }) {
  return (
    <div className="modern-table-card">
      <div className="table-header-box">
        <h3>🕒 Recent Orders Activity</h3>
        <button className="btn-blue-action" onClick={onViewAll}>View All</button>
      </div>
      <Table
        bodyId="overview-orders-tbody"
        headers={['Order ID', 'Customer', 'Phone', 'Total', 'Receipt', 'Status', 'Date']}
        rows={orders.data && orders.data.slice(-5).reverse()}
        loading="Loading latest orders..."
        empty="No recent orders."
        renderRow={(order) => (
          <tr>
            <td style={{ fontWeight: 700, color: '#2563eb' }}>{order.orderId || '-'}</td>
            <td style={{ fontWeight: 600 }}>{order.name || '-'}</td>
            <td>{order.phone || '-'}</td>
            <td style={{ fontWeight: 800, color: '#16a34a' }}>{money(order.total)}</td>
            <td><ReceiptButton receipt={order.receipt} onView={onViewReceipt} /></td>
            <td><span className={`status-select ${STATUS_CLASS[order.status] || 'status-Pending'}`}>{order.status || 'Pending'}</span></td>
            <td style={{ color: '#64748b', fontSize: 12 }}>{order.date || '-'}</td>
          </tr>
        )}
      />
    </div>
  );
}
