import Modal, { closeButton } from './Modal';
import { api } from '../lib/api';

const row = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 };
const Required = () => <span className="required-star">*</span>;

export default function PromoModal({ toast, onClose, onCreated }) {
  const save = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const code = form.get('code').trim().toUpperCase();
    const discountValue = parseFloat(form.get('value'));
    if (!code || Number.isNaN(discountValue) || discountValue <= 0) {
      return toast('Please provide valid coupon code and discount value', 'error');
    }
    try {
      const { response, result } = await api('/promotion', {
        method: 'POST',
        json: {
          code,
          description: form.get('description').trim(),
          discount_type: form.get('type'),
          discount_value: discountValue,
          min_order_amount: parseFloat(form.get('min')) || 0,
          usage_limit: form.get('limit') ? parseInt(form.get('limit'), 10) : null,
          end_date: form.get('end') || null,
          is_active: 1,
        },
      });
      if (!response.ok || result.status !== 'success') return toast(result.message || 'Could not create promo code', 'error');
      toast(`✅ Promo code "${code}" created!`);
      return onCreated();
    } catch (err) {
      console.error('Error creating promo code:', err);
      return toast('Network error creating promo code', 'error');
    }
  };

  return (
    <Modal id="promo-modal" onClose={onClose} style={{ maxWidth: 520, textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottom: '1px solid var(--border-color)', paddingBottom: 10 }}>
        <h3 style={{ margin: 0 }}>🎟️ Create Promo Coupon</h3>
        <button type="button" onClick={onClose} style={{ ...closeButton, fontSize: 22 }}>&times;</button>
      </div>
      <form id="create-promo-form" onSubmit={save}>
        <div className="field-group" style={{ marginBottom: 12 }}>
          <label className="field-label">Coupon Code <Required /></label>
          <input type="text" name="code" id="modal-promo-code" className="field-input" required placeholder="e.g. WELCOME10" style={{ textTransform: 'uppercase' }} />
        </div>
        <div className="field-group" style={{ marginBottom: 12 }}>
          <label className="field-label">Description / Note</label>
          <input type="text" name="description" id="modal-promo-desc" className="field-input" placeholder="e.g. 10% off for all orders over $15" />
        </div>
        <div style={row}>
          <div className="field-group">
            <label className="field-label">Discount Type <Required /></label>
            <select name="type" id="modal-promo-type" className="field-input" required>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount ($)</option>
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Discount Value <Required /></label>
            <input type="number" name="value" id="modal-promo-val" className="field-input" step="0.01" min="0.01" required placeholder="e.g. 10" />
          </div>
        </div>
        <div style={row}>
          <div className="field-group">
            <label className="field-label">Min. Order ($)</label>
            <input type="number" name="min" id="modal-promo-min" className="field-input" step="0.01" min="0" placeholder="0.00" />
          </div>
          <div className="field-group">
            <label className="field-label">Usage Limit (Total)</label>
            <input type="number" name="limit" id="modal-promo-limit" className="field-input" min="1" placeholder="Unlimited" />
          </div>
        </div>
        <div className="field-group" style={{ marginBottom: 16 }}>
          <label className="field-label">Expiry Date (Optional)</label>
          <input type="datetime-local" name="end" id="modal-promo-end" className="field-input" />
        </div>
        <div className="modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn-modal-cancel" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-modal-confirm">Save Coupon</button>
        </div>
      </form>
    </Modal>
  );
}
