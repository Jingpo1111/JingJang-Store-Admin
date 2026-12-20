import { useState } from 'react';
import Modal, { closeButton } from './Modal';
import { api } from '../lib/api';
import { forgetCachedProducts } from '../lib/store';
import { addColor, ColorChips, FileThumbs, OptionRows, optionRow, productFormData, UrlThumbs } from '../components/ProductInputs';

function initialForm(product, categories) {
  const wanted = product.categoryId || product.category_id || product.type || product.category_name;
  const category = categories.find((c) => String(c.id) === String(wanted) || c.name === wanted);
  const options = product.options || (Array.isArray(product.option_values) ? product.option_values : []);
  const rows = (Array.isArray(options) ? options : []).map((o) =>
    (typeof o === 'object' && o !== null
      ? optionRow(o.name || '', (Array.isArray(o.values) ? o.values.join(', ') : o.values) || '')
      : optionRow('Option', String(o))));

  return {
    name: product.name || '',
    categoryId: category ? String(category.id) : '',
    cartName: product.cartName || product.cart_name || product.name || '',
    price: product.price || '',
    colorName: product.colorName || product.color_name || '',
    specs: (Array.isArray(product.specs) ? product.specs : []).join('\n'),
    images: Array.isArray(product.images) ? product.images : [],
    colors: Array.isArray(product.colors) ? product.colors : [],
    photos: [],
    options: rows.length ? rows : [optionRow()],
  };
}

const Required = () => <span className="required-star">*</span>;
const section = { marginBottom: 16 };

export default function EditProductModal({ product, categories, toast, onClose, onSaved }) {
  const [form, setForm] = useState(() => initialForm(product, categories));
  const [colorInput, setColorInput] = useState('');
  const [picker, setPicker] = useState('#94a3b8');
  const [saving, setSaving] = useState(false);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const bind = (key) => ({ value: form[key], onChange: (e) => set(key)(e.target.value) });

  const pushColor = () => {
    const next = addColor(form.colors, colorInput, picker, toast);
    if (!next) return;
    set('colors')(next);
    setColorInput('');
  };

  const selectPhotos = (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    setForm((f) => ({ ...f, photos: [...f.photos, ...files] }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return undefined;
    const category = categories.find((c) => String(c.id) === form.categoryId);
    if (!form.name.trim() || !category || !form.price) return toast('Please fill all required fields (*)', 'error');

    setSaving(true);
    try {
      const body = productFormData({ ...form, price: String(form.price), category: category.name });
      body.append('existing_images', JSON.stringify(form.images));
      form.photos.forEach((file) => body.append('photos', file));
      const { result } = await api(`/products/${product.id}`, { method: 'PUT', body });
      if (result.status !== 'success') return toast('Failed to update product: ' + (result.message || ''), 'error');
      toast('✅ Product updated successfully!');
      forgetCachedProducts();
      return onSaved();
    } catch (err) {
      console.error('Error updating product:', err);
      return toast('Network error updating product. Wait a moment and refresh.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal id="edit-product-modal" onClose={onClose} style={{ maxWidth: 820, textAlign: 'left', maxHeight: '90vh', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottom: '1px solid var(--border-color)', paddingBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: '#eff6ff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', fontSize: 18 }}>✏️</div>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Edit Product</h3>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>Modify specifications, price, photos, and variations</p>
          </div>
        </div>
        <button type="button" onClick={onClose} style={closeButton}>&times;</button>
      </div>

      <form id="edit-product-form" onSubmit={submit}>
        <div className="input-row-flex" style={{ marginBottom: 14 }}>
          <div className="input-col">
            <label className="field-label">Display Product Name <Required /></label>
            <input type="text" id="edit-prod-name" className="field-input" required placeholder="e.g. iPhone 15 Pro Max" {...bind('name')} />
          </div>
          <div className="input-col">
            <label className="field-label">Category / Type <Required /></label>
            <select id="edit-prod-category" className="field-input" required {...bind('categoryId')}>
              <option value="">Select a category</option>
              {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
        </div>

        <div className="input-row-flex" style={{ marginBottom: 14 }}>
          <div className="input-col">
            <label className="field-label">Cart Item Name</label>
            <input type="text" id="edit-prod-cart-name" className="field-input" placeholder="e.g. iPhone 15 Pro Max 256GB" {...bind('cartName')} />
          </div>
          <div className="input-col">
            <label className="field-label">Price ($ USD) <Required /></label>
            <input type="number" id="edit-prod-price" className="field-input" step="0.01" min="0" required placeholder="999.00" {...bind('price')} />
          </div>
        </div>

        <div style={section}>
          <label className="field-label">Current Product Images</label>
          <div id="edit-existing-images-grid" className="photo-preview-grid">
            {form.images.length === 0 && <span style={{ color: '#94a3b8', fontSize: 12 }}>No existing photos retained.</span>}
            <UrlThumbs urls={form.images} onChange={set('images')} />
          </div>
        </div>

        <div style={section}>
          <label className="field-label">Add More Photos (Cloudinary)</label>
          <input type="file" id="edit-prod-photos-input" className="field-input" multiple accept="image/*" onChange={selectPhotos} />
          <div id="edit-new-photos-grid" className="photo-preview-grid" style={{ marginTop: 8 }}>
            <FileThumbs files={form.photos} onChange={set('photos')} />
          </div>
        </div>

        <div style={section}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="field-label" style={{ margin: 0 }}>Product Options &amp; Choices</label>
            <button type="button" className="btn-action-primary" style={{ padding: '4px 12px', fontSize: 12 }}
              onClick={() => set('options')([...form.options, optionRow()])}>+ Add Option</button>
          </div>
          <div id="edit-options-container" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <OptionRows rows={form.options} onChange={set('options')} />
          </div>
        </div>

        <div style={section}>
          <label className="field-label">Color Group Name</label>
          <input type="text" id="edit-prod-color-name" className="field-input" placeholder="e.g. color_iphone15" {...bind('colorName')} />
          <div className="input-row-flex" style={{ marginTop: 8, gap: 8 }}>
            <input type="text" id="edit-color-name-input" className="field-input" placeholder="Color name (e.g. Natural Titanium)" style={{ flex: 2 }}
              value={colorInput} onChange={(e) => setColorInput(e.target.value)} />
            <input type="color" id="edit-color-picker-input" value={picker} onChange={(e) => setPicker(e.target.value)}
              style={{ width: 50, height: 44, padding: 2, border: '1px solid var(--border-color)', borderRadius: 8, cursor: 'pointer' }} />
            <button type="button" className="btn-action-primary" onClick={pushColor} style={{ padding: '0 14px' }}>+ Add</button>
          </div>
          <div id="edit-color-chips-container" className="color-tags-container" style={{ marginTop: 8 }}>
            <ColorChips colors={form.colors} onChange={set('colors')} />
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label className="field-label">Specifications (one per line)</label>
          <textarea id="edit-prod-specs" className="field-input" rows="4"
            placeholder={'A17 Pro chip with 6-core GPU\nTitanium design with textured matte glass back'} {...bind('specs')} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--border-color)', paddingTop: 14 }}>
          <button type="button" className="btn-delete-sm" style={{ padding: '10px 18px', fontSize: 14 }} onClick={onClose}>Cancel</button>
          <button type="submit" id="btn-save-edit-product" className="btn-action-primary" style={{ padding: '10px 24px', fontSize: 14 }} disabled={saving}>
            {saving
              ? <><span>⏳</span><span>Saving Changes...</span></>
              : <><span>💾</span><span>Save Product Changes</span></>}
          </button>
        </div>
      </form>
    </Modal>
  );
}
