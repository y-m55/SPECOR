import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  BadgeCheck,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Edit3,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Search,
  Settings,
  ShoppingBag,
  Tags,
  Plus,
  Trash2,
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
  { id: 'categories', ar: 'التصنيفات', en: 'Categories', icon: Tags },
  { id: 'brands', ar: 'العلامات', en: 'Brands', icon: BadgeCheck },
  { id: 'variants', ar: 'المتغيرات', en: 'Variants', icon: Boxes },
  { id: 'orders', ar: 'الطلبات', en: 'Orders', icon: ShoppingBag },
  { id: 'returns', ar: 'المرتجعات', en: 'Returns', icon: ClipboardList },
  { id: 'customers', ar: 'العملاء', en: 'Customers', icon: Users },
  { id: 'inventory', ar: 'المخزون', en: 'Inventory', icon: Boxes },
  { id: 'coupons', ar: 'الخصومات', en: 'Coupons', icon: Tags },
  { id: 'cms', ar: 'المحتوى', en: 'Content', icon: Activity },
  { id: 'pages', ar: 'الصفحات', en: 'Pages', icon: ClipboardList },
  { id: 'settings', ar: 'الإعدادات', en: 'Settings', icon: Settings },
  { id: 'audit', ar: 'سجل التدقيق', en: 'Audit log', icon: ClipboardList },
  { id: 'reviews', ar: 'التقييمات', en: 'Reviews', icon: BadgeCheck },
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
  const [editor, setEditor] = useState<{ kind: string; row?: Record<string, unknown> } | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Record<string, unknown> | null>(null);
  const [mfaSetup, setMfaSetup] = useState<{ qrImage: string; secret: string; otpauthUri: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [catalogOptions, setCatalogOptions] = useState<{ categories: Array<Record<string, unknown>>; brands: Array<Record<string, unknown>>; products: Array<Record<string, unknown>> }>({
    categories: [],
    brands: [],
    products: [],
  });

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
        } else if (section === 'categories') {
          const data = await jsonRequest('/api/catalog/categories/');
          if (active) setRows(Array.isArray(data) ? data : data.results || []);
        } else if (section === 'brands') {
          const data = await jsonRequest('/api/catalog/brands/');
          if (active) setRows(Array.isArray(data) ? data : data.results || []);
        } else if (section === 'variants') {
          const data = await jsonRequest('/api/catalog/variants/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'orders') {
          const data = await jsonRequest('/api/orders/admin/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'returns') {
          const data = await jsonRequest('/api/orders/returns/');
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
        } else if (section === 'pages') {
          const data = await jsonRequest('/api/cms/pages/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'settings') {
          const data = await jsonRequest('/api/cms/settings/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
        } else if (section === 'audit') {
          const data = await jsonRequest('/api/auth/admin/audit/');
          if (active) setRows(Array.isArray(data) ? data : data.results || []);
        } else if (section === 'reviews') {
          const data = await jsonRequest('/api/reviews/');
          if (active) setRows(Array.isArray(data.results) ? data.results : data);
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

  useEffect(() => {
    let active = true;
    Promise.all([
      jsonRequest('/api/catalog/categories/'),
      jsonRequest('/api/catalog/brands/'),
      jsonRequest('/api/catalog/products/?page_size=100'),
    ]).then(([categories, brands, products]) => {
      if (!active) return;
      setCatalogOptions({
        categories: Array.isArray(categories) ? categories : [],
        brands: Array.isArray(brands) ? brands : [],
        products: Array.isArray((products as { results?: Array<Record<string, unknown>> }).results)
          ? ((products as { results: Array<Record<string, unknown>> }).results)
          : [],
      });
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const formatMoney = (value: number | string) =>
    new Intl.NumberFormat(isArabic ? 'ar-SA' : 'en-SA', { maximumFractionDigits: 2 }).format(Number(value || 0));

  const downloadReport = (format: 'excel' | 'pdf', type: string) => {
    const path = format === 'excel'
      ? `/api/reports/excel/${type}/`
      : `/api/reports/pdf/${type}/`;
    window.open(path, '_blank', 'noopener,noreferrer');
  };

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

  const configureMfa = async () => {
    try {
      const token = await csrfToken();
      const setup = await jsonRequest('/api/auth/mfa/setup/', {
        method: 'POST',
        headers: { 'X-CSRFToken': token },
      }) as { secret: string; otpauth_uri: string; qr_image: string; enabled: boolean };
      setMfaSetup({ qrImage: setup.qr_image, secret: setup.secret, otpauthUri: setup.otpauth_uri });
      setMfaCode('');
      setRecoveryCodes([]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to configure MFA');
    }
  };

  const enableMfa = async () => {
    if (!mfaCode.trim()) return;
    try {
      const token = await csrfToken();
      const data = await jsonRequest('/api/auth/mfa/enable/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify({ code: mfaCode }),
      }) as { recovery_codes?: string[] };
      setRecoveryCodes(data.recovery_codes || []);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to enable MFA');
    }
  };

  const openEditor = (kind: string, row?: Record<string, unknown>) => setEditor({ kind, row });

  const deleteRow = async (kind: string, row: Record<string, unknown>) => {
    if (!window.confirm(isArabic ? 'هل تريد حذف هذا السجل؟ قد يفشل الحذف إذا كان مرتبطاً ببيانات أخرى.' : 'Delete this record? It may fail if related data exists.')) return;
    const slugUrls: Record<string, string> = {
      product: `/api/catalog/products/${String(row.slug)}/`,
      category: `/api/catalog/categories/${String(row.slug)}/`,
      brand: `/api/catalog/brands/${String(row.slug)}/`,
      variant: `/api/catalog/variants/${row.id}/`,
      coupon: `/api/orders/coupons/${row.id}/`,
      banner: `/api/cms/banners/${row.id}/`,
      page: `/api/cms/pages/${row.id}/`,
      setting: `/api/cms/settings/${row.id}/`,
    };
    try {
      const token = await csrfToken();
      await jsonRequest(slugUrls[kind], { method: 'DELETE', headers: { 'X-CSRFToken': token } });
      setRows((current) => current.filter((item) => item.id !== row.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to delete record');
    }
  };

  const submitEditor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;
    if (editor.kind === 'images') {
      try {
        const token = await csrfToken();
        const form = event.currentTarget;
        const existing = (editor.row?.images as Array<Record<string, unknown>> | undefined) || [];
        for (const image of existing) {
          const sortInput = form.elements.namedItem(`image-${String(image.id)}-sort`) as HTMLInputElement | null;
          const primaryInput = form.elements.namedItem(`image-${String(image.id)}-primary`) as HTMLInputElement | null;
          await jsonRequest(`/api/catalog/images/${String(image.id)}/`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
            body: JSON.stringify({
              sort_order: sortInput ? Number(sortInput.value) : Number(image.sort_order || 0),
              is_primary: primaryInput ? primaryInput.checked : Boolean(image.is_primary),
            }),
          });
        }
        for (let index = 1; index <= 3; index += 1) {
          const input = form.elements.namedItem(`image_file_${index}`) as HTMLInputElement | null;
          const file = input?.files?.[0];
          if (!file) continue;
          const formData = new FormData();
          formData.set('product', String(editor.row?.id));
          formData.set('image_file', file);
          formData.set('sort_order', String(index));
          formData.set('is_primary', index === 1 ? 'true' : 'false');
          await fetch('/api/catalog/images/', {
            method: 'POST',
            headers: { 'X-CSRFToken': token },
            body: formData,
          }).then(async (response) => {
            if (!response.ok) throw new Error(`Image upload failed (${response.status})`);
          });
        }
        setEditor(null);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : 'Unable to manage images');
      }
      return;
    }
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const payload: Record<string, unknown> = {};
    Object.entries(values).forEach(([key, value]) => {
      if (key === 'category' || key === 'brand' || key === 'product') payload[key] = Number(value);
      else if (['price', 'compare_at_price', 'minimum_order', 'maximum_discount', 'discount_value', 'stock_quantity', 'sort_order'].includes(key) && value !== '') payload[key] = Number(value);
      else if (key === 'is_active' || key === 'is_default' || key === 'is_primary') payload[key] = value === 'on';
      else payload[key] = value;
    });
    if (editor.kind === 'product' && typeof payload.specifications === 'string') {
      try { payload.specifications = JSON.parse(String(payload.specifications)); } catch { payload.specifications = {}; }
    }
    if (editor.kind === 'setting') {
      try { payload.value = JSON.parse(String(payload.value)); } catch { payload.value = { text: payload.value }; }
    }
    const postUrls: Record<string, string> = {
      product: '/api/catalog/products/',
      category: '/api/catalog/categories/',
      brand: '/api/catalog/brands/',
      variant: '/api/catalog/variants/',
      coupon: '/api/orders/coupons/',
      banner: '/api/cms/banners/',
      page: '/api/cms/pages/',
      setting: '/api/cms/settings/',
    };
    const patchUrls: Record<string, string> = {
      product: `/api/catalog/products/${String(editor.row?.slug)}/`,
      category: `/api/catalog/categories/${String(editor.row?.slug)}/`,
      brand: `/api/catalog/brands/${String(editor.row?.slug)}/`,
      variant: `/api/catalog/variants/${editor.row?.id}/`,
      coupon: `/api/orders/coupons/${editor.row?.id}/`,
      banner: `/api/cms/banners/${editor.row?.id}/`,
      page: `/api/cms/pages/${editor.row?.id}/`,
      setting: `/api/cms/settings/${editor.row?.id}/`,
    };
    try {
      const token = await csrfToken();
      await jsonRequest(editor.row ? patchUrls[editor.kind] : postUrls[editor.kind], {
        method: editor.row ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify(payload),
      });
      setEditor(null);
      setSection(editor.kind === 'page' ? 'cms' : section);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save record');
    }
  };

  const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  const returnStatusOptions = ['requested', 'approved', 'rejected', 'refunded'];

  const updateReturnStatus = async (row: Record<string, unknown>, status: string) => {
    try {
      const token = await csrfToken();
      await jsonRequest(`/api/orders/returns/${row.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify({ status }),
      });
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, status } : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update return');
    }
  };

  const moderateReview = async (row: Record<string, unknown>, action: 'approve' | 'reject') => {
    try {
      const token = await csrfToken();
      const reason = action === 'reject'
        ? window.prompt(isArabic ? 'سبب رفض التقييم:' : 'Reason for rejection:', '') || ''
        : '';
      await jsonRequest(`/api/reviews/${row.id}/${action}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify(action === 'reject' ? { reason } : {}),
      });
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: action === 'approve' ? 'approved' : 'rejected', moderation_note: reason } : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to moderate review');
    }
  };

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
            <button type="button" onClick={() => void configureMfa()}>{isArabic ? 'MFA' : 'MFA'}</button>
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

          {mfaSetup && (
            <div className="admin-editor-backdrop" role="presentation" onMouseDown={() => setMfaSetup(null)}>
              <section className="admin-editor mfa-editor" onMouseDown={(event) => event.stopPropagation()}>
                <div className="admin-editor-heading"><div><small>MFA</small><h2>{isArabic ? 'إعداد المصادقة الثنائية' : 'Set up two-factor authentication'}</h2></div><button type="button" onClick={() => setMfaSetup(null)}><X size={18} /></button></div>
                <div className="mfa-editor-body">
                  <img src={mfaSetup.qrImage} alt="TOTP QR code" />
                  <div>
                    <label>{isArabic ? 'المفتاح اليدوي' : 'Manual key'}<input value={mfaSetup.secret} readOnly /></label>
                    <button type="button" onClick={() => void navigator.clipboard.writeText(mfaSetup.secret)}>{isArabic ? 'نسخ المفتاح' : 'Copy key'}</button>
                    <label>{isArabic ? 'رمز التحقق' : 'Verification code'}<input value={mfaCode} onChange={(event) => setMfaCode(event.target.value)} inputMode="numeric" /></label>
                    <button type="button" onClick={() => void enableMfa()}>{isArabic ? 'التحقق وتفعيل MFA' : 'Verify and enable MFA'}</button>
                  </div>
                  {recoveryCodes.length > 0 && <div className="mfa-recovery"><strong>{isArabic ? 'رموز الاسترداد' : 'Recovery codes'}</strong>{recoveryCodes.map((code) => <code key={code}>{code}</code>)}</div>}
                </div>
              </section>
            </div>
          )}

          {editor && (
            <div className="admin-editor-backdrop" role="presentation" onMouseDown={() => setEditor(null)}>
              <form className="admin-editor" onSubmit={(event) => void submitEditor(event)} onMouseDown={(event) => event.stopPropagation()}>
                <div className="admin-editor-heading">
                  <div><small>{isArabic ? 'إدارة البيانات' : 'Manage data'}</small><h2>{editor.row ? (isArabic ? 'تعديل السجل' : 'Edit record') : (isArabic ? 'إضافة سجل' : 'Add record')}</h2></div>
                  <button type="button" onClick={() => setEditor(null)} aria-label={isArabic ? 'إغلاق' : 'Close'}><X size={18} /></button>
                </div>
                <div className="admin-editor-fields">
                  {editor.kind === 'images' && (
                    <>
                      <div className="admin-editor-wide admin-image-existing">
                        <strong>{isArabic ? 'الصور الحالية' : 'Existing images'}</strong>
                        {(editor.row?.images as Array<Record<string, unknown>> | undefined || []).map((image) => (
                          <div key={String(image.id)} className="admin-image-row">
                            {Boolean(image.image_url) && <img src={String(image.image_url)} alt="" />}
                            <label>{isArabic ? 'الترتيب' : 'Order'}<input name={`image-${String(image.id)}-sort`} type="number" defaultValue={String(image.sort_order || 0)} /></label>
                            <label className="admin-editor-check"><input name={`image-${String(image.id)}-primary`} type="checkbox" defaultChecked={Boolean(image.is_primary)} />{isArabic ? 'رئيسية' : 'Primary'}</label>
                          </div>
                        ))}
                      </div>
                      {[1, 2, 3].map((index) => (
                        <label className="admin-editor-wide" key={index}>{isArabic ? `صورة ${index}` : `Image ${index}`}<input name={`image_file_${index}`} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" /></label>
                      ))}
                    </>
                  )}
                  {editor.kind === 'product' && (
                    <>
                      <label>{isArabic ? 'الاسم بالعربية' : 'Arabic name'}<input name="name_ar" defaultValue={String(editor.row?.name_ar || '')} required /></label>
                      <label>{isArabic ? 'الاسم بالإنجليزية' : 'English name'}<input name="name_en" defaultValue={String(editor.row?.name_en || '')} required /></label>
                      <label>{isArabic ? 'الرابط التعريفي' : 'Slug'}<input name="slug" defaultValue={String(editor.row?.slug || '')} required /></label>
                      <label>{isArabic ? 'رقم الموديل' : 'Model number'}<input name="model_number" defaultValue={String(editor.row?.model_number || '')} /></label>
                      <label>{isArabic ? 'الفئة' : 'Category'}<select name="category" defaultValue={String((editor.row?.category as Record<string, unknown>)?.id || '')} required>{catalogOptions.categories.map((item) => <option key={String(item.id)} value={String(item.id)}>{isArabic ? String(item.name_ar) : String(item.name_en)}</option>)}</select></label>
                      <label>{isArabic ? 'العلامة' : 'Brand'}<select name="brand" defaultValue={String((editor.row?.brand as Record<string, unknown>)?.id || '')} required>{catalogOptions.brands.map((item) => <option key={String(item.id)} value={String(item.id)}>{isArabic ? String(item.name_ar) : String(item.name_en)}</option>)}</select></label>
                      <label>{isArabic ? 'حالة النشر' : 'Status'}<select name="status" defaultValue={String(editor.row?.status || 'active')}><option value="draft">draft</option><option value="active">active</option><option value="archived">archived</option></select></label>
                      <label className="admin-editor-wide">{isArabic ? 'المواصفات JSON' : 'Specifications JSON'}<textarea name="specifications" defaultValue={JSON.stringify(editor.row?.specifications || {}, null, 2)} /></label>
                      <label className="admin-editor-wide">{isArabic ? 'الوصف بالعربية' : 'Arabic description'}<textarea name="description_ar" defaultValue={String(editor.row?.description_ar || '')} /></label>
                      <label className="admin-editor-wide">{isArabic ? 'الوصف بالإنجليزية' : 'English description'}<textarea name="description_en" defaultValue={String(editor.row?.description_en || '')} /></label>
                    </>
                  )}
                  {editor.kind === 'category' && (
                    <>
                      <label>{isArabic ? 'الاسم بالعربية' : 'Arabic name'}<input name="name_ar" defaultValue={String(editor.row?.name_ar || '')} required /></label>
                      <label>{isArabic ? 'الاسم بالإنجليزية' : 'English name'}<input name="name_en" defaultValue={String(editor.row?.name_en || '')} required /></label>
                      <label>{isArabic ? 'الرابط' : 'Slug'}<input name="slug" defaultValue={String(editor.row?.slug || '')} required /></label>
                      <label>{isArabic ? 'ترتيب الظهور' : 'Sort order'}<input name="sort_order" type="number" defaultValue={String(editor.row?.sort_order || 0)} /></label>
                      <label className="admin-editor-wide">{isArabic ? 'الوصف بالعربية' : 'Arabic description'}<textarea name="description_ar" defaultValue={String(editor.row?.description_ar || '')} /></label>
                      <label className="admin-editor-wide">{isArabic ? 'الوصف بالإنجليزية' : 'English description'}<textarea name="description_en" defaultValue={String(editor.row?.description_en || '')} /></label>
                      <label className="admin-editor-check"><input type="checkbox" name="is_active" defaultChecked={editor.row ? Boolean(editor.row.is_active) : true} />{isArabic ? 'مفعل' : 'Active'}</label>
                    </>
                  )}
                  {editor.kind === 'brand' && (
                    <>
                      <label>{isArabic ? 'الاسم بالعربية' : 'Arabic name'}<input name="name_ar" defaultValue={String(editor.row?.name_ar || '')} required /></label>
                      <label>{isArabic ? 'الاسم بالإنجليزية' : 'English name'}<input name="name_en" defaultValue={String(editor.row?.name_en || '')} required /></label>
                      <label>{isArabic ? 'الرابط' : 'Slug'}<input name="slug" defaultValue={String(editor.row?.slug || '')} required /></label>
                      <label>{isArabic ? 'شعار URL' : 'Logo URL'}<input name="logo_url" defaultValue={String(editor.row?.logo_url || '')} /></label>
                      <label className="admin-editor-check"><input type="checkbox" name="is_active" defaultChecked={editor.row ? Boolean(editor.row.is_active) : true} />{isArabic ? 'مفعل' : 'Active'}</label>
                    </>
                  )}
                  {editor.kind === 'variant' && (
                    <>
                      <label>{isArabic ? 'المنتج' : 'Product'}<select name="product" defaultValue={String(editor.row?.product || '')} required>{catalogOptions.products.map((item) => <option key={String(item.id)} value={String(item.id)}>{isArabic ? String(item.name_ar) : String(item.name_en)}</option>)}</select></label>
                      <label>{isArabic ? 'SKU' : 'SKU'}<input name="sku" defaultValue={String(editor.row?.sku || '')} required /></label>
                      <label>{isArabic ? 'اسم المتغير' : 'Variant name'}<input name="variant_name" defaultValue={String(editor.row?.variant_name || '')} required /></label>
                      <label>{isArabic ? 'السعر' : 'Price'}<input name="price" type="number" step="0.01" defaultValue={String(editor.row?.price || '')} required /></label>
                      <label>{isArabic ? 'سعر الخصم' : 'Compare at'}<input name="compare_at_price" type="number" step="0.01" defaultValue={String(editor.row?.compare_at_price || '')} /></label>
                      <label>{isArabic ? 'المخزون' : 'Stock'}<input name="stock_quantity" type="number" defaultValue={String(editor.row?.stock_quantity || 0)} /></label>
                      <label>{isArabic ? 'العملة' : 'Currency'}<input name="currency" defaultValue={String(editor.row?.currency || 'SAR')} /></label>
                      <label className="admin-editor-check"><input type="checkbox" name="is_active" defaultChecked={editor.row ? Boolean(editor.row.is_active) : true} />{isArabic ? 'مفعل' : 'Active'}</label>
                    </>
                  )}
                  {editor.kind === 'coupon' && (
                    <>
                      <label>{isArabic ? 'الكود' : 'Code'}<input name="code" defaultValue={String(editor.row?.code || '')} required /></label>
                      <label>{isArabic ? 'النوع' : 'Type'}<select name="discount_type" defaultValue={String(editor.row?.discount_type || 'percentage')}><option value="percentage">percentage</option><option value="fixed">fixed</option></select></label>
                      <label>{isArabic ? 'القيمة' : 'Value'}<input name="discount_value" type="number" step="0.01" defaultValue={String(editor.row?.discount_value || '')} required /></label>
                      <label>{isArabic ? 'الحد الأدنى' : 'Minimum order'}<input name="minimum_order" type="number" step="0.01" defaultValue={String(editor.row?.minimum_order || 0)} /></label>
                      <label>{isArabic ? 'الحد الأقصى للخصم' : 'Maximum discount'}<input name="maximum_discount" type="number" step="0.01" defaultValue={String(editor.row?.maximum_discount || '')} /></label>
                      <label>{isArabic ? 'حد الاستخدام' : 'Usage limit'}<input name="usage_limit" type="number" defaultValue={String(editor.row?.usage_limit || '')} /></label>
                      <label>{isArabic ? 'يبدأ في' : 'Starts'}<input name="starts_at" type="datetime-local" defaultValue={String(editor.row?.starts_at || '').slice(0, 16)} required /></label>
                      <label>{isArabic ? 'ينتهي في' : 'Ends'}<input name="ends_at" type="datetime-local" defaultValue={String(editor.row?.ends_at || '').slice(0, 16)} required /></label>
                      <label className="admin-editor-check"><input type="checkbox" name="is_active" defaultChecked={editor.row ? Boolean(editor.row.is_active) : true} />{isArabic ? 'مفعل' : 'Active'}</label>
                    </>
                  )}
                  {editor.kind === 'banner' && (
                    <>
                      <label>{isArabic ? 'العنوان بالعربية' : 'Arabic title'}<input name="title_ar" defaultValue={String(editor.row?.title_ar || '')} required /></label>
                      <label>{isArabic ? 'العنوان بالإنجليزية' : 'English title'}<input name="title_en" defaultValue={String(editor.row?.title_en || '')} required /></label>
                      <label>{isArabic ? 'رابط الصورة' : 'Image URL'}<input name="image_url" defaultValue={String(editor.row?.image_url || '')} /></label>
                      <label>{isArabic ? 'رابط الزر' : 'Button URL'}<input name="button_url" defaultValue={String(editor.row?.button_url || '')} /></label>
                      <label>{isArabic ? 'ترتيب الظهور' : 'Sort order'}<input name="sort_order" type="number" defaultValue={String(editor.row?.sort_order || 0)} /></label>
                      <label className="admin-editor-wide">{isArabic ? 'الوصف بالعربية' : 'Arabic description'}<textarea name="description_ar" defaultValue={String(editor.row?.description_ar || '')} /></label>
                      <label className="admin-editor-wide">{isArabic ? 'الوصف بالإنجليزية' : 'English description'}<textarea name="description_en" defaultValue={String(editor.row?.description_en || '')} /></label>
                      <label className="admin-editor-check"><input type="checkbox" name="is_active" defaultChecked={editor.row ? Boolean(editor.row.is_active) : true} />{isArabic ? 'مفعل' : 'Active'}</label>
                    </>
                  )}
                  {editor.kind === 'page' && (
                    <>
                      <label>{isArabic ? 'الرابط' : 'Slug'}<input name="slug" defaultValue={String(editor.row?.slug || '')} required /></label>
                      <label>{isArabic ? 'العنوان بالعربية' : 'Arabic title'}<input name="title_ar" defaultValue={String(editor.row?.title_ar || '')} required /></label>
                      <label className="admin-editor-wide">{isArabic ? 'العنوان بالإنجليزية' : 'English title'}<input name="title_en" defaultValue={String(editor.row?.title_en || '')} required /></label>
                      <label className="admin-editor-wide">{isArabic ? 'المحتوى بالعربية' : 'Arabic body'}<textarea name="body_ar" defaultValue={String(editor.row?.body_ar || '')} /></label>
                      <label className="admin-editor-wide">{isArabic ? 'المحتوى بالإنجليزية' : 'English body'}<textarea name="body_en" defaultValue={String(editor.row?.body_en || '')} /></label>
                      <label className="admin-editor-check"><input type="checkbox" name="is_active" defaultChecked={editor.row ? Boolean(editor.row.is_active) : true} />{isArabic ? 'مفعل' : 'Active'}</label>
                    </>
                  )}
                  {editor.kind === 'setting' && (
                    <>
                      <label>{isArabic ? 'المفتاح' : 'Key'}<input name="key" defaultValue={String(editor.row?.key || '')} required /></label>
                      <label className="admin-editor-wide">{isArabic ? 'القيمة JSON' : 'JSON value'}<textarea name="value" defaultValue={JSON.stringify(editor.row?.value || {}, null, 2)} required /></label>
                    </>
                  )}
                </div>
                <div className="admin-editor-actions"><button type="button" onClick={() => setEditor(null)}>{isArabic ? 'إلغاء' : 'Cancel'}</button><button type="submit">{isArabic ? 'حفظ' : 'Save'}</button></div>
              </form>
            </div>
          )}

          {section === 'dashboard' && summary && (
            <>
              <div className="admin-report-actions">
                <button type="button" onClick={() => downloadReport('excel', 'sales')}>{isArabic ? 'تصدير المبيعات Excel' : 'Export sales Excel'}</button>
                <button type="button" onClick={() => downloadReport('pdf', 'sales')}>{isArabic ? 'تقرير المبيعات PDF' : 'Sales PDF'}</button>
                <button type="button" onClick={() => downloadReport('excel', 'inventory')}>{isArabic ? 'تصدير المخزون Excel' : 'Export inventory Excel'}</button>
                <button type="button" onClick={() => downloadReport('excel', 'customers')}>{isArabic ? 'تصدير العملاء Excel' : 'Export customers Excel'}</button>
              </div>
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
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'الطلب' : 'Order'}</th><th>{isArabic ? 'العميل' : 'Customer'}</th><th>{isArabic ? 'الإجمالي' : 'Total'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'الفاتورة' : 'Invoice'}</th></tr></thead><tbody>
                {rows.map((row) => (
                  <tr key={String(row.id)}>
                    <td>{String(row.order_number)}</td><td>{String(row.shipping_name || '')}</td><td>{formatMoney(String(row.total))} SAR</td>
                    <td><select value={String(row.status)} onChange={(event) => void updateOrderStatus(row, event.target.value)}>{statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}</select></td>
                    <td><button type="button" className="admin-row-action" onClick={() => window.open(`/api/reports/pdf/invoice/${row.id}/`, '_blank', 'noopener,noreferrer')}>{isArabic ? 'طباعة' : 'Print'}</button></td>
                  </tr>
                ))}
              </tbody></table></div>
            </section>
          )}

          {section === 'returns' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'خدمة ما بعد البيع' : 'After-sales'}</small><h2>{isArabic ? 'المرتجعات والاسترداد' : 'Returns and refunds'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'الطلب' : 'Order'}</th><th>{isArabic ? 'السبب' : 'Reason'}</th><th>{isArabic ? 'المبلغ' : 'Amount'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.order)}</td><td>{String(row.reason)}</td><td>{formatMoney(String(row.refund_amount))} SAR</td><td><select value={String(row.status)} onChange={(event) => void updateReturnStatus(row, event.target.value)}>{returnStatusOptions.map((status) => <option key={status} value={status}>{status}</option>)}</select></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'customers' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'قاعدة العملاء' : 'Customer base'}</small><h2>{isArabic ? 'العملاء' : 'Customers'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'العميل' : 'Customer'}</th><th>{isArabic ? 'البريد' : 'Email'}</th><th>{isArabic ? 'الطلبات' : 'Orders'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'التفاصيل' : 'Details'}</th></tr></thead><tbody>
                {rows.map((row) => (
                  <tr key={String(row.id)}><td>{getName(row)}</td><td>{String(row.email)}</td><td>{String(row.order_count || 0)}</td><td><button type="button" className="admin-row-action" onClick={() => void toggleCustomer(row)}>{row.is_active ? (isArabic ? 'تعطيل' : 'Disable') : (isArabic ? 'تفعيل' : 'Enable')}</button></td><td><button type="button" className="admin-row-action" onClick={() => setSelectedCustomer(row)}>{isArabic ? 'عرض' : 'View'}</button></td></tr>
                ))}
              </tbody></table></div>
              {selectedCustomer && (
                <div className="admin-customer-detail">
                  <h3>{isArabic ? 'ملف العميل' : 'Customer profile'} — {getName(selectedCustomer)}</h3>
                  <p>{isArabic ? 'إجمالي المشتريات:' : 'Total purchases:'} {formatMoney(String(selectedCustomer.total_spent || 0))} SAR</p>
                  <div><strong>{isArabic ? 'العناوين' : 'Addresses'}</strong>{(selectedCustomer.addresses as Array<Record<string, unknown>> || []).map((address) => <span key={String(address.id)}>{String(address.label)} · {String(address.city)} · {String(address.street_address)}</span>)}</div>
                  <div><strong>{isArabic ? 'آخر الطلبات' : 'Recent orders'}</strong>{(selectedCustomer.recent_orders as Array<Record<string, unknown>> || []).map((order) => <span key={String(order.id)}>{String(order.order_number)} · {String(order.status)} · {formatMoney(String(order.total))} SAR</span>)}</div>
                </div>
              )}
            </section>
          )}

          {section === 'products' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'الكتالوج' : 'Catalog'}</small><h2>{isArabic ? 'المنتجات' : 'Products'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('product')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'المنتج' : 'Product'}</th><th>{isArabic ? 'الفئة' : 'Category'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'السعر' : 'Price'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.filter((row) => !search || getName(row).toLocaleLowerCase().includes(search.toLocaleLowerCase())).map((row) => {
                  const category = row.category as Record<string, unknown> | undefined;
                  const variants = row.variants as Array<Record<string, unknown>> | undefined;
                  return <tr key={String(row.id)}><td>{getName(row)}</td><td>{isArabic ? String(category?.name_ar || '') : String(category?.name_en || '')}</td><td>{String(row.status || 'active')}</td><td>{variants?.[0] ? `${formatMoney(String(variants[0].price))} SAR` : '—'}</td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('product', row)}><Edit3 size={13} /></button><button type="button" onClick={() => openEditor('images', row)}>{isArabic ? 'صور' : 'Images'}</button><button type="button" onClick={() => void deleteRow('product', row)}><Trash2 size={13} /></button></div></td></tr>;
                })}
              </tbody></table></div>
            </section>
          )}

          {section === 'categories' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'التنظيم' : 'Organization'}</small><h2>{isArabic ? 'التصنيفات' : 'Categories'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('category')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'الفئة' : 'Category'}</th><th>{isArabic ? 'الرابط' : 'Slug'}</th><th>{isArabic ? 'الترتيب' : 'Order'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{getName(row)}</td><td>{String(row.slug)}</td><td>{String(row.sort_order)}</td><td>{row.is_active ? (isArabic ? 'مفعل' : 'Active') : (isArabic ? 'معطل' : 'Inactive')}</td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('category', row)}><Edit3 size={13} /></button><button type="button" onClick={() => void deleteRow('category', row)}><Trash2 size={13} /></button></div></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'brands' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'الماركات' : 'Brands'}</small><h2>{isArabic ? 'العلامات التجارية' : 'Brands'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('brand')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'العلامة' : 'Brand'}</th><th>{isArabic ? 'الرابط' : 'Slug'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{getName(row)}</td><td>{String(row.slug)}</td><td>{row.is_active ? (isArabic ? 'مفعل' : 'Active') : (isArabic ? 'معطل' : 'Inactive')}</td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('brand', row)}><Edit3 size={13} /></button><button type="button" onClick={() => void deleteRow('brand', row)}><Trash2 size={13} /></button></div></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'variants' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'الخيارات' : 'Options'}</small><h2>{isArabic ? 'متغيرات المنتجات' : 'Product variants'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('variant')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>SKU</th><th>{isArabic ? 'الاسم' : 'Name'}</th><th>{isArabic ? 'السعر' : 'Price'}</th><th>{isArabic ? 'المخزون' : 'Stock'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.sku)}</td><td>{String(row.variant_name)}</td><td>{formatMoney(String(row.price))} SAR</td><td>{String(row.stock_quantity)} / {String(row.reserved_quantity)}</td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('variant', row)}><Edit3 size={13} /></button><button type="button" onClick={() => void deleteRow('variant', row)}><Trash2 size={13} /></button></div></td></tr>)}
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
              <div className="admin-card-heading"><div><small>{isArabic ? 'العروض' : 'Offers'}</small><h2>{isArabic ? 'الكوبونات' : 'Coupons'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('coupon')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'الكود' : 'Code'}</th><th>{isArabic ? 'النوع' : 'Type'}</th><th>{isArabic ? 'القيمة' : 'Value'}</th><th>{isArabic ? 'الاستخدام' : 'Usage'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.code)}</td><td>{String(row.discount_type)}</td><td>{String(row.discount_value)}</td><td>{String(row.usage_count)} / {row.usage_limit ? String(row.usage_limit) : '∞'}</td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('coupon', row)}><Edit3 size={13} /></button><button type="button" onClick={() => void deleteRow('coupon', row)}><Trash2 size={13} /></button></div></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'cms' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'الواجهة' : 'Storefront'}</small><h2>{isArabic ? 'بنرات المتجر' : 'Store banners'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('banner')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'العنوان' : 'Title'}</th><th>{isArabic ? 'الرابط' : 'Link'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{getName(row)}</td><td>{String(row.button_url || '')}</td><td>{row.is_active ? (isArabic ? 'مفعل' : 'Active') : (isArabic ? 'معطل' : 'Inactive')}</td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('banner', row)}><Edit3 size={13} /></button><button type="button" onClick={() => void deleteRow('banner', row)}><Trash2 size={13} /></button></div></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'pages' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'المحتوى' : 'Content'}</small><h2>{isArabic ? 'صفحات المتجر' : 'Content pages'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('page')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'العنوان' : 'Title'}</th><th>{isArabic ? 'الرابط' : 'Slug'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{getName(row)}</td><td>{String(row.slug)}</td><td>{row.is_active ? (isArabic ? 'مفعل' : 'Active') : (isArabic ? 'معطل' : 'Inactive')}</td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('page', row)}><Edit3 size={13} /></button><button type="button" onClick={() => void deleteRow('page', row)}><Trash2 size={13} /></button></div></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'settings' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'عام' : 'General'}</small><h2>{isArabic ? 'إعدادات المتجر' : 'Store settings'}</h2></div><button type="button" className="admin-add-button" onClick={() => openEditor('setting')}><Plus size={15} />{isArabic ? 'إضافة' : 'Add'}</button></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'المفتاح' : 'Key'}</th><th>{isArabic ? 'القيمة' : 'Value'}</th><th>{isArabic ? 'إجراءات' : 'Actions'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.key)}</td><td><code>{JSON.stringify(row.value)}</code></td><td><div className="admin-row-actions"><button type="button" onClick={() => openEditor('setting', row)}><Edit3 size={13} /></button><button type="button" onClick={() => void deleteRow('setting', row)}><Trash2 size={13} /></button></div></td></tr>)}
              </tbody></table></div>
            </section>
          )}

          {section === 'reviews' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading"><div><small>{isArabic ? 'محتوى العملاء' : 'Customer content'}</small><h2>{isArabic ? 'اعتماد التقييمات' : 'Review moderation'}</h2></div></div>
              <div className="admin-table-wrap"><table><thead><tr><th>{isArabic ? 'العميل' : 'Customer'}</th><th>{isArabic ? 'التقييم' : 'Rating'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'الإجراء' : 'Action'}</th></tr></thead><tbody>
                {rows.map((row) => <tr key={String(row.id)}><td>{String(row.user_name || '—')}</td><td>{String(row.rating)} / 5</td><td>{String(row.status)}</td><td><div className="admin-row-actions"><button type="button" onClick={() => void moderateReview(row, 'approve')}>{isArabic ? 'اعتماد' : 'Approve'}</button><button type="button" onClick={() => void moderateReview(row, 'reject')}>{isArabic ? 'رفض' : 'Reject'}</button></div></td></tr>)}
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
