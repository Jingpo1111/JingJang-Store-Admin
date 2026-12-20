import { useState } from 'react';
import Table from '../components/Table';
import { cdnImage } from '../lib/images';
import { api } from '../lib/api';
import { forgetCachedProducts } from '../lib/store';
import { DELETE_PASSWORD } from '../config';
import { categoryName, matchesTerm, money } from '../lib/format';

const badge = { background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', fontSize: 11, padding: '2px 7px', borderRadius: 4, fontWeight: 600 };

function OptionBadges({ product }) {
  const options = product.options || (Array.isArray(product.option_values) ? product.option_values : []);
  if (!Array.isArray(options) || options.length === 0) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
      {options.map((option, i) => (
        <span key={i} style={badge}>
          🏷️ {option?.name ? `${option.name}: ${Array.isArray(option.values) ? option.values.join(', ') : option.values}` : String(option)}
        </span>
      ))}
    </div>
  );
}

export default function Products({ products, categories, search, toast, onAdd, onEdit }) {
  const [filter, setFilter] = useState('ALL');

  const rows = products.data && products.data.filter((p) =>
    (filter === 'ALL' || categoryName(p).toLowerCase() === filter.toLowerCase())
    && matchesTerm(search, p.name, p.cartName || p.cart_name, categoryName(p)));

  const remove = async (product) => {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) return undefined;
    const password = window.prompt(`Enter admin security password (default: ${DELETE_PASSWORD}):`, DELETE_PASSWORD);
    if (password === null) return undefined;
    if (password.trim() !== DELETE_PASSWORD) return toast('Incorrect password. Action cancelled.', 'error');
    try {
      const { result } = await api(`/products/${product.id}`, { method: 'DELETE' });
      if (result.status !== 'success') return toast(result.message || 'Delete failed', 'error');
      toast('Product deleted successfully!');
      forgetCachedProducts();
      return products.load();
    } catch (err) {
      return toast('Error deleting product: ' + (err.message || err), 'error');
    }
  };

  return (
    <>
      <div className="filters-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>Filter:</span>
          <select id="products-cat-filter" className="field-input" style={{ width: 'auto', padding: '6px 10px', fontSize: 13, minHeight: 36 }}
            value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All Categories</option>
            {categories.map((cat) => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
          </select>
        </div>
        <button className="btn-blue-action" onClick={onAdd}>➕ Add Product</button>
      </div>

      <div className="modern-table-card">
        <Table
        bodyId="products-tbody"
          headers={['ID', 'Photo', 'Product Name', 'Category', 'Cart Name', 'Price', 'Specs', 'Colors', 'Date Added', 'Action']}
          rows={rows}
          loading="Loading products catalog..."
          error={!products.data && products.error && 'Failed to connect to products API'}
          empty="No products found."
          renderRow={(p) => (
            <tr data-product-id={p.id}>
              <td style={{ fontWeight: 700, color: '#2563eb' }}>#{p.id}</td>
              <td>
                {p.images?.[0]
                  ? <img src={cdnImage(p.images[0], 100)} alt="" loading="lazy" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                  : <span style={{ color: '#94a3b8', fontSize: 11 }}>No photo</span>}
              </td>
              <td style={{ fontWeight: 700, color: '#0f172a', maxWidth: 200, whiteSpace: 'normal' }}>{p.name}<OptionBadges product={p} /></td>
              <td><span style={{ background: '#f0fdf4', color: '#15803d', padding: '4px 10px', borderRadius: 6, fontWeight: 700, fontSize: 11 }}>{categoryName(p) || '-'}</span></td>
              <td style={{ color: '#64748b' }}>{p.cartName || p.cart_name || '-'}</td>
              <td style={{ fontWeight: 800, color: '#16a34a' }}>{money(p.price)}</td>
              <td style={{ color: '#64748b', fontSize: 12 }}>{p.specs?.length || 0} spec(s)</td>
              <td style={{ color: '#64748b', fontSize: 12 }}>{p.colors?.length || 0} variation(s)</td>
              <td style={{ color: '#94a3b8', fontSize: 12 }}>{p.created_at ? new Date(p.created_at).toLocaleDateString() : '-'}</td>
              <td>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-edit-sm" onClick={() => onEdit(p)}>✏️ Edit</button>
                  <button className="btn-delete-sm" onClick={() => remove(p)}>Delete</button>
                </div>
              </td>
            </tr>
          )}
        />
      </div>
    </>
  );
}
