function Card({ kind, title, value, id, subtext, subtextId, icon }) {
  return (
    <div className={`kpi-card kpi-${kind}`}>
      <div className="kpi-info">
        <h4>{title}</h4>
        <div className="kpi-value" id={id}>{value}</div>
        <div className="kpi-subtext" id={subtextId}>{subtext}</div>
      </div>
      <div className={`kpi-icon-box icon-${kind}`}>{icon}</div>
    </div>
  );
}

export default function KpiGrid({ orders, pending, products, users }) {
  const revenue = orders
    .filter((o) => (o.status || '').toLowerCase() !== 'cancelled')
    .reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);

  return (
    <div className="kpi-grid">
      <Card kind="revenue" title="Total Sales" id="kpi-total-revenue" subtext="Completed orders" icon="💰"
        value={'$' + revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} />
      <Card kind="orders" title="Orders" id="kpi-total-orders" value={orders.length} subtextId="kpi-orders-subtext" subtext={`${pending} pending`} icon="📦" />
      <Card kind="products" title="Products" id="kpi-total-products" value={products.length} subtext="Catalog items" icon="🛍️" />
      <Card kind="users" title="Customers" id="kpi-total-users" value={users.length} subtext="Accounts" icon="👥" />
    </div>
  );
}
