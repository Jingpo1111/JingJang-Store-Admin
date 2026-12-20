import Modal, { closeButton } from './Modal';

export default function ReceiptModal({ receipt, onClose }) {
  return (
    <Modal id="receipt-modal" onClose={onClose} style={{ maxWidth: 600, textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
        <h3 style={{ margin: 0 }}>🧾 Payment Receipt</h3>
        <button type="button" onClick={onClose} style={closeButton}>&times;</button>
      </div>
      <div id="receipt-modal-content" style={{ maxHeight: '65vh', overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
        <img src={receipt} alt="Payment receipt" style={{ maxWidth: '100%', maxHeight: '60vh', borderRadius: 10, objectFit: 'contain' }} />
      </div>
    </Modal>
  );
}
