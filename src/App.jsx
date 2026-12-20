import { useEffect, useRef, useState } from 'react';
import { api } from './lib/api';
import { useStoreData } from './lib/store';
import { useBackClose } from './lib/backstack';
import Sidebar from './components/Sidebar';
import KpiGrid from './components/KpiGrid';
import Toasts, { useToasts } from './components/Toasts';
import Overview from './sections/Overview';
import Orders from './sections/Orders';
import Products from './sections/Products';
import AddProduct from './sections/AddProduct';
import Categories from './sections/Categories';
import Promotions from './sections/Promotions';
import Users from './sections/Users';
import CategoryModal from './modals/CategoryModal';
import ReceiptModal from './modals/ReceiptModal';
import PromoModal from './modals/PromoModal';
import EditProductModal from './modals/EditProductModal';

const TITLES = {
  'overview': ['Dashboard', 'Overview metrics and latest transactions'],
  'orders': ['Orders', 'Track and manage customer orders'],
  'products': ['Products', 'Manage active catalog inventory'],
  'add-product': ['Add Product', 'Upload photos & create new product'],
  'categories': ['Categories', 'Organize store collections'],
  'promotions': ['Promotions & Coupons', 'Manage discount codes and special customer offers'],
  'users': ['Customers', 'Registered customer directory'],
};

// Each section has its own address (#orders), so refresh and Back keep your place
const sectionFromHash = () => {
  const name = window.location.hash.slice(1);
  return Object.hasOwn(TITLES, name) ? name : 'overview';
};

export default function App() {
  const store = useStoreData();
  const { orders, products, users, categories, promotions, loadAll } = store;
  const { toasts, toast, dismiss } = useToasts();

  const [section, setSection] = useState(sectionFromHash);
  const [navigated, setNavigated] = useState(() => Boolean(window.location.hash));
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [newCategoryId, setNewCategoryId] = useState('');
  const [categoryModal, setCategoryModal] = useState(false);
  const [promoModal, setPromoModal] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [editing, setEditing] = useState(null);
  const savingCategory = useRef(false);

  useEffect(() => {
    loadAll();
    if (sectionFromHash() === 'promotions') promotions.load();
  }, [loadAll, promotions.load]);

  const pending = orders.list.filter((o) => ['pending', ''].includes((o.status || '').toLowerCase())).length;

  // Each section reloads its own data when opened
  const open = (next) => {
    window.scrollTo(0, 0);
    setSection(next);
    setNavigated(true);
    setSearch('');
    setSidebarOpen(false);
    const reload = {
      overview: loadAll,
      orders: orders.load,
      products: products.load,
      categories: categories.load,
      promotions: promotions.load,
      users: users.load,
    }[next];
    reload?.();
  };

  const show = (next) => {
    if (next !== sectionFromHash()) window.history.pushState(null, '', `#${next}`);
    open(next);
  };

  // Back and forward buttons
  const followAddress = useRef(null);
  followAddress.current = () => {
    if (sectionFromHash() !== section) open(sectionFromHash());
  };
  useEffect(() => {
    const onPop = () => followAddress.current();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Back also closes an open popup
  useBackClose(categoryModal, () => setCategoryModal(false));
  useBackClose(promoModal, () => setPromoModal(false));
  useBackClose(Boolean(receipt), () => setReceipt(null));
  useBackClose(Boolean(editing), () => setEditing(null));

  const createCategory = async (input) => {
    if (savingCategory.current) return null;
    const name = input.trim();
    if (!name) {
      toast('Please enter category name', 'error');
      return null;
    }
    savingCategory.current = true;
    try {
      const { result } = await api('/categories', { method: 'POST', json: { name } });
      if (result.status !== 'success') {
        toast(result.message || 'Failed to add category', 'error');
        return null;
      }
      toast(`Category "${name}" created!`);
      await categories.load();
      return result;
    } catch (err) {
      toast('Error saving category', 'error');
      return null;
    } finally {
      savingCategory.current = false;
    }
  };

  const view = (name) => ({ id: `sec-${name}`, className: `section-view ${section === name ? 'active' : ''}` });
  const termFor = (name) => (section === name ? search.toLowerCase().trim() : '');
  const searchProps = { type: 'text', value: search, onChange: (e) => setSearch(e.target.value) };

  const [title, subtitle] = navigated
    ? TITLES[section]
    : ['Dashboard Overview', 'Monitor store activity, orders, and products'];

  return (
    <>
      <Sidebar section={section} open={sidebarOpen} pending={pending} onSelect={show} onToggle={() => setSidebarOpen((o) => !o)} />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-toggle" onClick={() => setSidebarOpen((o) => !o)} aria-label="Open Navigation">☰</button>
            <div className="page-title">
              <h2 id="topbar-title">{title}</h2>
              <p id="topbar-subtitle">{subtitle}</p>
            </div>
          </div>
          <div className="topbar-right">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input id="global-search-input" placeholder="Quick search..." {...searchProps} />
            </div>
            <button className="btn-refresh" onClick={() => { loadAll(); toast('🔄 Store data updated', 'info'); }} title="Reload data">
              <span>🔄</span>
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="mobile-search-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input id="mobile-search-input" placeholder="Search orders, products, users..." {...searchProps} />
          </div>
        </div>

        <main className="content-container">
          {section === 'overview' && (
            <KpiGrid orders={orders.list} pending={pending} products={products.list} users={users.list} />
          )}

          {/* All sections stay mounted so filters and half-filled forms survive navigation */}
          <section {...view('overview')}>
            <Overview orders={orders} onViewAll={() => show('orders')} onViewReceipt={setReceipt} />
          </section>
          <section {...view('orders')}>
            <Orders orders={orders} search={termFor('orders')} toast={toast} onViewReceipt={setReceipt} />
          </section>
          <section {...view('products')}>
            <Products products={products} categories={categories.list} search={termFor('products')} toast={toast}
              onAdd={() => show('add-product')} onEdit={setEditing} />
          </section>
          <section {...view('add-product')}>
            <AddProduct categories={categories.list} categoryId={newCategoryId} onCategory={setNewCategoryId}
              onNewCategory={() => setCategoryModal(true)} toast={toast}
              onPublished={async () => { await loadAll(); show('products'); }} />
          </section>
          <section {...view('categories')}>
            <Categories categories={categories} createCategory={createCategory} toast={toast} />
          </section>
          <section {...view('promotions')}>
            <Promotions promotions={promotions} toast={toast} onNew={() => setPromoModal(true)} />
          </section>
          <section {...view('users')}>
            <Users users={users} search={termFor('users')} />
          </section>
        </main>
      </div>

      {categoryModal && (
        <CategoryModal
          onClose={() => setCategoryModal(false)}
          onSave={async (name) => {
            const result = await createCategory(name);
            if (!result) return;
            setCategoryModal(false);
            if (result.data?.id) setNewCategoryId(String(result.data.id));
          }}
        />
      )}
      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
      {editing && (
        <EditProductModal key={editing.id} product={editing} categories={categories.list} toast={toast}
          onClose={() => setEditing(null)} onSaved={() => { setEditing(null); products.load(); }} />
      )}
      {promoModal && (
        <PromoModal toast={toast} onClose={() => setPromoModal(false)}
          onCreated={() => { setPromoModal(false); promotions.load(); }} />
      )}
      <Toasts toasts={toasts} dismiss={dismiss} />
    </>
  );
}
