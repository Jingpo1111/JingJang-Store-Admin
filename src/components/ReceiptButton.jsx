export default function ReceiptButton({ receipt, onView }) {
  if (!receipt || receipt === 'No Receipt') return <span style={{ color: '#94a3b8', fontSize: 12 }}>None</span>;
  return <button className="btn-view-receipt" onClick={() => onView(receipt)}>Receipt</button>;
}
