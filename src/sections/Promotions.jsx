import Table from '../components/Table';
import { api } from '../lib/api';
import { money } from '../lib/format';

const pill = { padding: '4px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700 };

function StatusBadge({ promo }) {
  if (!promo.is_active) return <span style={{ ...pill, background: '#f1f5f9', color: '#64748b' }}>Disabled</span>;
  if (promo.end_date && new Date(promo.end_date) < new Date()) {
    return <span style={{ ...pill, background: '#fee2e2', color: '#dc2626' }}>Expired</span>;
  }
  return <span style={{ ...pill, background: '#dcfce7', color: '#15803d' }}>Active</span>;
}

export default function Promotions({ promotions, toast, onNew }) {
  const toggle = async (promo) => {
    try {
      const { response, result } = await api(`/promotion/${promo.id}/toggle`, { method: 'PATCH' });
      if (!response.ok) return toast(result.message || 'Error updating status', 'error');
      toast(result.message || 'Status updated');
      return promotions.load();
    } catch (err) {
      return toast('Failed to toggle status', 'error');
    }
  };

  const remove = async (promo) => {
    if (!window.confirm(`Are you sure you want to delete coupon "${promo.code}"?`)) return undefined;
    try {
      const { response, result } = await api(`/promotion/${promo.id}`, { method: 'DELETE' });
      if (!response.ok) return toast(result.message || 'Error deleting coupon', 'error');
      toast(`Coupon "${promo.code}" deleted`);
      return promotions.load();
    } catch (err) {
      return toast('Failed to delete coupon', 'error');
    }
  };

  return (
    <div className="modern-table-card">
      <div className="table-header-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>🎟️ Promotion &amp; Coupon Codes</h3>
        <button className="btn-blue-action" onClick={onNew}>➕ New Coupon</button>
      </div>
      <Table
        bodyId="promotions-tbody"
        headers={['Code', 'Description', 'Discount', 'Min Order', 'Usage', 'Expires', 'Status', { label: 'Action', width: 140 }]}
        rows={promotions.data}
        loading="Loading promotions..."
        error={promotions.error && 'Failed to load promotions'}
        empty={'No promotion codes created yet. Click "+ New Coupon" to create one.'}
        renderRow={(promo) => (
          <tr>
            <td><strong style={{ color: '#2563eb', letterSpacing: '0.5px' }}>{promo.code}</strong></td>
            <td style={{ fontSize: 12, color: '#64748b' }}>{promo.description || '-'}</td>
            <td><strong style={{ color: '#16a34a' }}>{promo.discount_type === 'percentage' ? `${promo.discount_value}% OFF` : `${money(promo.discount_value)} OFF`}</strong></td>
            <td style={{ fontSize: 12 }}>{promo.min_order_amount > 0 ? money(promo.min_order_amount) : 'None'}</td>
            <td style={{ fontSize: 12, fontWeight: 600 }}>{promo.used_count} / {promo.usage_limit || '∞'}</td>
            <td style={{ fontSize: 12 }}>
              {promo.end_date ? new Date(promo.end_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Never'}
            </td>
            <td><StatusBadge promo={promo} /></td>
            <td style={{ whiteSpace: 'nowrap' }}>
              <button className="btn-blue-action" style={{ padding: '4px 8px', fontSize: 11, marginRight: 4 }} onClick={() => toggle(promo)}>
                {promo.is_active ? 'Disable' : 'Enable'}
              </button>
              {' '}
              <button className="btn-delete-sm" onClick={() => remove(promo)}>Delete</button>
            </td>
          </tr>
        )}
      />
    </div>
  );
}
