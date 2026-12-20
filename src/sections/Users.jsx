import Table from '../components/Table';
import { matchesTerm } from '../lib/format';

export default function Users({ users, search }) {
  const rows = users.data && [...users.data].reverse().filter((u) => matchesTerm(search, u.userId, u.username, u.email));

  return (
    <div className="modern-table-card">
      <div className="table-header-box">
        <h3>👥 Customer Accounts</h3>
      </div>
      <Table
        bodyId="users-tbody"
        headers={['User ID', 'Username', 'Email Address', 'Joined Date']}
        rows={rows}
        loading="Loading customer accounts..."
        error={users.error && `Failed to connect to users API (${users.error})`}
        empty="No customers found."
        renderRow={(u) => (
          <tr>
            <td style={{ fontWeight: 700, color: '#10b981' }}>{u.userId || '-'}</td>
            <td style={{ fontWeight: 700, color: '#0f172a' }}>{u.username || '-'}</td>
            <td style={{ color: '#2563eb' }}>{u.email || '-'}</td>
            <td style={{ color: '#64748b', fontSize: 12 }}>{u.registerDate || '-'}</td>
          </tr>
        )}
      />
    </div>
  );
}
