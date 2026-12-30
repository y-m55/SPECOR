import { useEffect, useState } from 'react';
import {
  Activity,
  BadgeCheck,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Search,
  Settings,
  ShoppingBag,
  Tags,
  Users,
  X,
} from 'lucide-react';

type Language = 'ar' | 'en';
type Theme = 'light' | 'dark';

type AdminPanelProps = {
  isArabic: boolean;
  theme: Theme;
  onBack: () => void;
  onLogout: () => void;
  onToggleTheme: () => void;
};

type Summary = {
  products: number;
  active_products: number;
  categories: number;
  customers: number;
  orders: number;
  open_orders: number;
  available_stock: number;
  low_stock_variants: number;
  total_revenue_30d: number | string;
  latest_orders: Array<{ id: number; order_number: string; status: string; total: string; created_at: string }>;
  order_status_counts: Array<{ status: string; total: number }>;
  top_products: Array<{ product_name: string; quantity: number; revenue: number | string }>;
};

const sections = [
  { id: 'dashboard', ar: 'لوحة التحكم', en: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', ar: 'المنتجات', en: 'Products', icon: PackageCheck },
  { id: 'orders', ar: 'الطلبات', en: 'Orders', icon: ShoppingBag },
  { id: 'customers', ar: 'العملاء', en: 'Customers', icon: Users },
  { id: 'inventory', ar: 'المخزون', en: 'Inventory', icon: Boxes },
  { id: 'coupons', ar: 'الخصومات', en: 'Coupons', icon: Tags },
  { id: 'cms', ar: 'المحتوى', en: 'Content', icon: Activity },
  { id: 'settings', ar: 'الإعدادات', en: 'Settings', icon: Settings },
  { id: 'audit', ar: 'سجل التدقيق', en: 'Audit log', icon: ClipboardList },
] as const;

type SectionId = (typeof sections)[number]['id'];

async function csrfToken() {
  const response = await fetch('/api/auth/csrf/');
  if (!response.ok) throw new Error('Unable to secure the session');
  const data = await response.json() as { csrfToken: string };
  return data.csrfToken;
}

async function jsonRequest(url: string, options: RequestInit = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((data as { detail?: string }).detail || `Request failed (${response.status})`);
  return data;
}

export default function AdminPanel({ isArabic, theme, onBack, onLogout, onToggleTheme }: AdminPanelProps) {
  const language: Language = isArabic ? 'ar' : 'en';
  const [section, setSection] = useState<SectionId>('dashboard');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const load = async () => {
      try {
        if (section === 'dashboard') {
          const data = await jsonRequest('/api/admin/summary/');
          if (active) setSummary(data as Summary);
        } else if (section === 'products') {
          const data = await jsonRequest('/api/catalog/products/?page_size=100');
          if (active) setRows(Array.isArray(data.results) ? data.results : []);
        } else if (section === 'orders') {
          const data = await jsonRequest('/api/orders/admin/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'customers') {
          const data = await jsonRequest(`/api/auth/admin/customers/${search ? `?search=${encodeURIComponent(search)}` : ''}`);
          if (active) setRows(Array.isArray(data) ? data : data.results || []);
        } else if (section === 'inventory') {
          const data = await jsonRequest('/api/inventory/movements/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'coupons') {
          const data = await jsonRequest('/api/orders/coupons/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'cms') {
          const data = await jsonRequest('/api/cms/banners/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'settings') {
          const data = await jsonRequest('/api/cms/settings/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'audit') {
          const data = await jsonRequest('/api/auth/admin/audit/');
          if (active) setRows(Array.isArray(data) ? data : data.results || []);
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load data');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [section, search]);

  const formatMoney = (value: number | string) =>
    new Intl.NumberFormat(isArabic ? 'ar-SA' : 'en-SA', { maximumFractionDigits: 2 }).format(Number(value || 0));

  const getName = (row: Record<string, unknown>) => isArabic
    ? String(row.name_ar || row.title_ar || row.email || row.order_number || '')
    : String(row.name_en || row.title_en || row.email || row.order_number || '');

  const updateOrderStatus = async (row: Record<string, unknown>, status: string) => {
    try {
      const token = await csrfToken();
      await jsonRequest(`/api/orders/admin/${row.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify({ status }),
      });
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, status } : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update order');
    }
  };

  const toggleCustomer = async (row: Record<string, unknown>) => {
    try {
      const token = await csrfToken();
      await jsonRequest(`/api/auth/admin/customers/${row.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify({ is_active: !row.is_active }),
      });
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, is_active: !row.is_active } : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update customer');
    }
  };

  const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <main className="admin-panel" dir={isArabic ? 'rtl' : 'ltr'} lang={language}>
      <aside className="admin-sidebar">
        <button type="button" className="admin-panel-brand" onClick={onBack}>
          <span className="brand-mark"><span /></span><span className="brand-word">SPECOR.</span>
        </button>
        <nav className="admin-panel-nav" aria-label={isArabic ? 'إدارة المتجر' : 'Store administration'}>
          {sections.map(({ id, ar, en, icon: Icon }) => (
            <button type="button" key={id} className={section === id ? 'active' : ''} onClick={() => setSection(id)}>
              <Icon size={18} /><span>{isArabic ? ar : en}</span><ChevronRight size={14} />
            </button>
          ))}
        </nav>
        <button type="button" className="admin-panel-logout" onClick={onLogout}><LogOut size={17} /><span>{isArabic ? 'تسجيل الخروج' : 'Sign out'}</span></button>
      </aside>

      <section className="admin-panel-main">
        <header className="admin-panel-header">
          <div>
            <span>{isArabic ? 'مساحة إدارة SPECOR' : 'SPECOR administration'}</span>
            <strong>{isArabic ? sections.find((item) => item.id === section)?.ar : sections.find((item) => item.id === section)?.en}</strong>
          </div>
          <div className="admin-panel-actions">
            <button type="button" onClick={onToggleTheme} aria-pressed={theme === 'dark'}>
              {theme === 'dark' ? (isArabic ? 'الوضع الفاتح' : 'Light') : (isArabic ? 'الوضع الداكن' : 'Dark')}
            </button>
            <button type="button" onClick={onBack}>{isArabic ? 'عرض المتجر' : 'View store'}</button>
          </div>
        </header>

        <div className="admin-panel-content">
          {['products', 'orders', 'customers', 'inventory', 'coupons', 'cms', 'settings', 'audit'].includes(section) && (
            <label className="admin-panel-search">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isArabic ? 'بحث...' : 'Search...'} />
            </label>
          )}

          {error && <p className="admin-panel-error" role="alert">{error}</p>}
          {loading && <p className="admin-panel-loading">{isArabic ? 'جارٍ تحميل البيانات...' : 'Loading data...'}</p>}

          {section === 'dashboard' && summary && (
            <>
              <div className="admin-stat-grid">
                {[
                  { label: isArabic ? 'إجمالي المبيعات (30 يوم)' : 'Revenue (30d)', value: `${formatMoney(summary.total_revenue_30d)} SAR`, icon: CircleDollarSign },
                  { label: isArabic ? 'إجمالي الطلبات' : 'Total orders', value: summary.orders, icon: ShoppingBag },
                  { label: isArabic ? 'الطلبات الجديدة' : 'Open orders', value: summary.open_orders, icon: Activity },
                  { label: isArabic ? 'إجمالي العملاء' : 'Customers', value: summary.customers, icon: Users },
                  { label: isArabic ? 'المنتجات' : 'Products', value: summary.products, icon: PackageCheck },
                  { label: isArabic ? 'مخزون منخفض' : 'Low stock', value: summary.low_stock_variants, icon: Boxes },
                ].map(({ label, value, icon: Icon }) => (
                  <article className="admin-stat" key={label}><span><Icon size={18} /></span><div><small>{label}</small><strong>{value}</strong></div></article>
                ))}
              </div>
              <div className="admin-data-grid">
                <section className="admin-panel-card">
                  <div className="admin-card-heading"><div><small>{isArabic ? 'الأحدث' : 'Latest'}</small><h2>{isArabic ? 'آخر الطلبات' : 'Recent orders'}</h2></div></div>
                  <div className="admin-table-wrap">
                    <table><thead><tr><th>{isArabic ? 'الطلب' : 'Order'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'الإجمالي' : 'Total'}</th></tr></thead><tbody>
                      {summary.latest_orders.map((order) => <tr key={order.id}><td>{order.order_number}</td><td><span className={`admin-status status-${order.status}`}>{order.status}</span></td><td>{formatMoney(order.total)} SAR</td></tr>)}
                    </tbody></table>
                  </div>
                </section>
                <section className="admin-panel-card">
                  <div className="admin-card-heading"><div><small>{isArabic ? 'التحليل' : 'Analytics'}</small><h2>{isArabic ? 'الأكثر مبيعاً' : 'Top products'}</h2></div></div>
                  <div className="admin-top-list">
                    {summary.top_products.map((item) => (
                      <div key={item.product_name}><span>{item.product_name}</span><strong>{item.quantity}</strong></div>
                    ))}
                    {!summary.top_products.length && <p className="admin-empty">{isArabic ? 'لا توجد بيانات مبيعات بعد.' : 'No sales data yet.'}</p>}
                  </div>
                </section>
              </div>
            </>
          )}

          {section === 'orders' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'المتابعة' : 'Operations'}</small><h2>{isArabic ? 'جميع الطلبات' : 'All orders'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'الطلب' : 'Order'}</th><th>{isArabic ? 'العميل' : 'Customer'}</th><th>{isArabic ? 'الإجمالي' : 'Total'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th></tr></thead><tbody>
                {rows.map((row) => (
                  <tr key={String(row.id)}>
                    <td>{String(row.order_number)}</td><td>{String(row.shipping_name || '')}</td><td>{formatMoney(String(row.total))} SAR</td>
                    <td><select value={String(row.status)} onChange={(event) => void updateOrderStatus(row, event.target.value)}>{statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}</select></td>
                  </tr>
                ))}
              </tbody></table></div>
            </section>
          )}

          {section === 'customers' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'قاعدة العملاء' : 'Customer base'}</small><h2>{isArabic ? 'العملاء' : 'Customers'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'العميل' : 'Customer'}</th><th>{isArabic ? 'البريد' : 'Email'}</th><th>{isArabic ? 'الطلبات' : 'Orders'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th></tr></thead><tbody>
                {rows.map((row) => (
                  <tr key={String(row.id)}><td>{getName(row)}</td><td>{String(row.email)}</td><td>{String(row.order_count || 0)}</td><td><button type="button" className="admin-row-action" onClick={() => void toggleCustomer(row)}>{row.is_active ? (isArabic ? 'تعطيل' : 'Disable') : (isArabic ? 'تفعيل' : 'Enable')}</button></td></tr>
                ))}
              </tbody></table></div>
            </section>
          )}

          {section === 'products' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'الكتالوج' : 'Catalog'}</small><h2>{isArabic ? 'المنتجات' : 'Products'}</h2></div><BadgeCheck size={18} /></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'المنتج' : 'Product'}</th><th>{isArabic ? 'الفئة' : 'Category'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'السعر' : 'Price'}</th></tr></thead><tbody>
                {rows.filter((row) => !search || getName(row).toLocaleLowerCase().includes(search.toLocaleLowerCase())).map((row) => {
                  const category = row.category as Record<string, unknown> | undefined;
                  const variants = row.variants as Array<Record<string, unknown>> | undefined;
                  return <tr key={String(row.id)}><td>{getName(row)}</td><td>{isArabic ? String(category?.name_ar || '') : String(category?.name_en || '')}</td><td>{String(row.status || 'active')}</td><td>{variants?.[0] ? `${formatMoney(String(variants[0].price))} SAR` : '—'}</td></tr>;
                })}
              </tbody></table></div>
            </section>
          )}

          {section === 'inventory' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'التدقيق' : 'Audit trail'}</small><h2>{isArabic ? 'حركات المخزون' : 'Inventory movements'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'المنتج' : 'Product'}</th><th>{isArabic ? 'SKU' : 'SKU'}</th><th>{isArabic ? 'التغيير' : 'Change'}</th><th>{isArabic ? 'السبب' : 'Reason'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.product_name || '')}</td><td>{String(row.sku || '')}</td><td>{String(row.quantity_change)}</td><td>{String(row.reason)}</td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'coupons' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'العروض' : 'Offers'}</small><h2>{isArabic ? 'الكوبونات' : 'Coupons'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'الكود' : 'Code'}</th><th>{isArabic ? 'النوع' : 'Type'}</th><th>{isArabic ? 'القيمة' : 'Value'}</th><th>{isArabic ? 'الاستخدام' : 'Usage'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.code)}</td><td>{String(row.discount_type)}</td><td>{String(row.discount_value)}</td><td>{String(row.usage_count)} / {row.usage_limit ? String(row.usage_limit) : '∞'}</td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'cms' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'الواجهة' : 'Storefront'}</small><h2>{isArabic ? 'بنرات المتجر' : 'Store banners'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'العنوان' : 'Title'}</th><th>{isArabic ? 'الرابط' : 'Link'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{getName(row)}</td><td>{String(row.button_url || '')}</td><td>{row.is_active ? (isArabic ? 'مفعل' : 'Active') : (isArabic ? 'معطل' : 'Inactive')}</td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'settings' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'عام' : 'General'}</small><h2>{isArabic ? 'إعدادات المتجر' : 'Store settings'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'المفتاح' : 'Key'}</th><th>{isArabic ? 'القيمة' : 'Value'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.key)}</td><td><code>{JSON.stringify(row.value)}</code></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'audit' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'الحماية' : 'Security'}</small><h2>{isArabic ? 'سجل التدقيق' : 'Audit log'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'المستخدم' : 'User'}</th><th>{isArabic ? 'العملية' : 'Action'}</th><th>{isArabic ? 'الكيان' : 'Entity'}</th><th>{isArabic ? 'النتيجة' : 'Result'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.actor_email || '—')}</td><td>{String(row.action)}</td><td>{`${String(row.entity_type)} ${String(row.entity_id)}`}</td><td>{row.success ? (isArabic ? 'نجح' : 'Success') : (isArabic ? 'فشل' : 'Failed')}</td></tr>)}
              </tbody></table></div>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
