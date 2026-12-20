import { useState } from 'react';
import Table from '../components/Table';
import { api } from '../lib/api';

export default function Categories({ categories, createCategory, toast }) {
  const [name, setName] = useState('');

  const add = async () => {
    if (await createCategory(name)) setName('');
  };

  const remove = async (category) => {
    if (!window.confirm(`Are you sure you want to delete category "${category.name}"?`)) return undefined;
    try {
      const { result } = await api(`/categories/${category.id}`, { method: 'DELETE' });
      if (result.status !== 'success') return toast(result.message || 'Failed to delete category', 'error');
      toast(`Category "${category.name}" deleted.`);
      return categories.load();
    } catch (err) {
      return toast('Error deleting category', 'error');
    }
  };

  return (
    <div className="modern-table-card" style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="table-header-box">
        <h3>🏷️ Store Categories</h3>
        <div className="input-row-flex" style={{ width: '100%', maxWidth: 350 }}>
          <input type="text" id="quick-add-cat-name" className="field-input" placeholder="New category name" style={{ minHeight: 40 }}
            value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn-blue-action" style={{ minHeight: 40 }} onClick={add}>+ Add</button>
        </div>
      </div>
      <Table
        bodyId="categories-tbody"
        headers={[{ label: 'ID', width: 80 }, 'Category Name', { label: 'Action', width: 100 }]}
        rows={categories.data}
        loading="Loading categories..."
        empty="No categories found."
        renderRow={(category) => (
          <tr>
            <td style={{ fontWeight: 700, color: '#2563eb' }}>#{category.id}</td>
            <td style={{ fontWeight: 700, color: '#0f172a' }}>{category.name}</td>
            <td><button className="btn-delete-sm" onClick={() => remove(category)}>Delete</button></td>
          </tr>
        )}
      />
    </div>
  );
}
