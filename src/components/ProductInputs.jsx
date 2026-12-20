// Option groups, colour chips and photo thumbnails shared by the add and edit product forms.
import { useEffect, useState } from 'react';
import { cdnImage } from '../lib/images';

let rowId = 0;
export const optionRow = (name = '', values = '') => ({ id: ++rowId, name, values });

export function collectOptions(rows) {
  return rows
    .map((row) => ({ name: row.name.trim(), values: row.values.split(',').map((s) => s.trim()).filter(Boolean) }))
    .filter((option) => option.name && option.values.length > 0);
}

export function OptionRows({ rows, onChange }) {
  const update = (id, key, value) => onChange(rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)));
  const remove = (id) => {
    const rest = rows.filter((row) => row.id !== id);
    onChange(rest.length ? rest : [optionRow()]);
  };

  return rows.map((row) => (
    <div className="admin-option-row input-row-flex" style={{ gap: 8 }} key={row.id}>
      <input type="text" className="field-input opt-group-name" placeholder="Option Name (e.g. Size, Type)"
        value={row.name} onChange={(e) => update(row.id, 'name', e.target.value)} style={{ flex: 1 }} />
      <input type="text" className="field-input opt-group-values" placeholder="Choices separated by commas (e.g. S, M, L, XL)"
        value={row.values} onChange={(e) => update(row.id, 'values', e.target.value)} style={{ flex: 2 }} />
      <button type="button" className="btn-delete-sm" style={{ minHeight: 44, padding: '0 14px', borderRadius: 8, fontSize: 16 }}
        onClick={() => remove(row.id)} title="Remove this option">&times;</button>
    </div>
  ));
}

function isLight(hex) {
  let c = hex.substring(1);
  if (c.length === 3) c = [...c].map((x) => x + x).join('');
  const rgb = parseInt(c, 16);
  return 0.2126 * ((rgb >> 16) & 0xff) + 0.7152 * ((rgb >> 8) & 0xff) + 0.0722 * (rgb & 0xff) > 200;
}

// Returns the list with the colour added, or null (after a toast) if it can't be.
export function addColor(colors, name, colorCode, toast) {
  const trimmed = name.trim();
  if (!trimmed) {
    toast('Please type a color name', 'info');
    return null;
  }
  if (colors.some((c) => String(c.name || '').toLowerCase() === trimmed.toLowerCase())) {
    toast('Color variation already added', 'info');
    return null;
  }
  return [...colors, { name: trimmed, value: trimmed, colorCode, border: isLight(colorCode) }];
}

export function ColorChips({ colors, onChange }) {
  return colors.map((color, index) => (
    <div className="color-tag-pill" key={color.name || index}>
      <span className="color-tag-dot" style={{ backgroundColor: color.colorCode }} />
      <span>{color.name}</span>
      <span className="color-tag-x" onClick={() => onChange(colors.filter((_, i) => i !== index))} title="Remove">&times;</span>
    </div>
  ));
}

function Thumb({ src, onRemove, title }) {
  return (
    <div className="thumb-preview-box">
      {src && <img src={src} alt="" />}
      <button type="button" className="thumb-remove-btn" onClick={onRemove} title={title}>&times;</button>
    </div>
  );
}

function FileThumb({ file, onRemove }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return <Thumb src={url} onRemove={onRemove} />;
}

export function FileThumbs({ files, onChange }) {
  return files.map((file, index) => (
    <FileThumb key={`${file.name}-${file.lastModified}-${index}`} file={file}
      onRemove={() => onChange(files.filter((_, i) => i !== index))} />
  ));
}

export function UrlThumbs({ urls, onChange }) {
  return urls.map((url, index) => (
    <Thumb key={url} src={cdnImage(url, 200)} title="Remove this existing image" onRemove={() => onChange(urls.filter((_, i) => i !== index))} />
  ));
}

export function productFormData({ name, categoryId, category, cartName, price, colorName, specs, colors, options }) {
  const data = new FormData();
  data.append('name', name.trim());
  data.append('category_id', categoryId);
  data.append('type', category);
  data.append('cart_name', cartName.trim() || name.trim());
  data.append('price', price);
  if (colorName.trim()) data.append('color_name', colorName.trim());
  data.append('specs', JSON.stringify(specs.split('\n').map((s) => s.trim()).filter(Boolean)));
  data.append('colors', JSON.stringify(colors));

  const groups = collectOptions(options);
  if (groups.length > 0) {
    data.append('option_name', groups.map((o) => o.name).join(', '));
    data.append('option_values', JSON.stringify(groups));
  }
  return data;
}
