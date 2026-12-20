import { useState } from 'react';
import Modal from './Modal';

export default function CategoryModal({ onSave, onClose }) {
  const [name, setName] = useState('');

  return (
    <Modal id="category-modal" onClose={onClose}>
      <h3>🏷️ Create New Category</h3>
      <div className="field-group">
        <label className="field-label" htmlFor="modal-cat-name-input">Category Name</label>
        <input type="text" id="modal-cat-name-input" className="field-input" placeholder="e.g. Phone, Monitor, Headset" autoFocus
          value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSave(name); } }} />
      </div>
      <div className="modal-actions">
        <button type="button" className="btn-modal-cancel" onClick={onClose}>Cancel</button>
        <button type="button" className="btn-modal-confirm" onClick={() => onSave(name)}>Save Category</button>
      </div>
    </Modal>
  );
}
