// Overlay that closes when the backdrop is clicked.
export default function Modal({ id, style, onClose, children }) {
  return (
    <div id={id} className="modal-overlay" style={{ display: 'flex' }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" style={style}>{children}</div>
    </div>
  );
}

export const closeButton = { border: 'none', background: 'none', fontSize: 24, cursor: 'pointer', color: '#64748b', padding: '4px 8px' };
