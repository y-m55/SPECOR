import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  BadgeCheck,
  BatteryCharging,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Heart,
  Headphones,
  Laptop,
  Menu,
  MessageCircle,
  Monitor,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Smartphone,
  Star,
  Truck,
  Watch,
  X,
  Zap,
} from 'lucide-react';

type Language = 'ar' | 'en';
type CategoryId = 'all' | 'phones' | 'laptops' | 'audio' | 'wearables';

type Product = {
  id: number;
  name: string;
  nameAr: string;
  detail: string;
  detailAr: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  oldPrice?: number;
  rating: string;
  reviews: number;
  badge?: 'new' | 'best' | 'offer';
  image: string;
  tone: string;
};

const products: Product[] = [
  {
    id: 1,
    name: 'iPhone 16 Pro',
    nameAr: 'آيفون 16 برو',
    detail: '256GB · Natural Titanium',
    detailAr: '256 جيجابايت · تيتانيوم طبيعي',
    category: 'phones',
    price: 4699,
    oldPrice: 4999,
    rating: '4.9',
    reviews: 128,
    badge: 'best',
    image:
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-lilac',
  },
  {
    id: 2,
    name: 'MacBook Air 15”',
    nameAr: 'ماك بوك إير 15 بوصة',
    detail: 'M3 chip · 16GB · 512GB',
    detailAr: 'شريحة M3 · ذاكرة 16 جيجابايت · 512 جيجابايت',
    category: 'laptops',
    price: 6299,
    rating: '4.8',
    reviews: 86,
    badge: 'new',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-blue',
  },
  {
    id: 3,
    name: 'Sony WH-1000XM5',
    nameAr: 'سوني WH-1000XM5',
    detail: 'Wireless noise cancelling',
    detailAr: 'لاسلكية · إلغاء ضوضاء متقدم',
    category: 'audio',
    price: 1299,
    oldPrice: 1499,
    rating: '4.9',
    reviews: 214,
    badge: 'offer',
    image:
      'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-peach',
  },
  {
    id: 4,
    name: 'Apple Watch Series 10',
    nameAr: 'ساعة أبل Series 10',
    detail: '46mm · Jet Black Aluminium',
    detailAr: '46 ملم · ألمنيوم أسود لامع',
    category: 'wearables',
    price: 1799,
    rating: '4.7',
    reviews: 73,
    image:
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-green',
  },
];

const categoryIcons = {
  phones: Smartphone,
  laptops: Laptop,
  audio: Headphones,
  wearables: Watch,
};

const copy = {
  ar: {
    announcement: 'توصيل مجاني للطلبات فوق 500 ر.س · تسوّق بثقة مع SPECOR',
    navPhones: 'الجوالات',
    navComputers: 'الكمبيوتر',
    navAudio: 'الصوتيات',
    navWearables: 'الأجهزة القابلة للارتداء',
    searchPlaceholder: 'ابحث عن جهازك القادم...',
    language: 'English',
    heroEyebrow: 'اختيار أذكى يبدأ من هنا',
    heroTitle: 'تقنيتك،<br />على <span>مقاسك.</span>',
    heroDescription:
      'اكتشف أجهزة تستحق اقتناءها. قارن المواصفات، افهم خياراتك، واختر بثقة — بدون ضجيج.',
    heroAction: 'اكتشف المنتجات',
    heroSecondary: 'كيف نساعدك؟',
    heroNote: 'اختيارات أذكى. تسوّق أريح.',
    heroTag: 'الأكثر طلباً هذا الأسبوع',
    heroProduct: 'iPhone 16 Pro',
    heroPrice: 'يبدأ من 4,699 ر.س',
    categoriesEyebrow: 'تصفّح حسب اهتمامك',
    categoriesTitle: 'شيءٌ لكل لحظة.',
    categoriesSub: 'كل ما تحتاجه، مختار بعناية.',
    phones: 'الجوالات',
    phonesSub: 'تواصل بلا حدود',
    laptops: 'اللابتوبات',
    laptopsSub: 'أنجز أكثر، أينما كنت',
    audio: 'الصوتيات',
    audioSub: 'عِش كل نغمة',
    wearables: 'الأجهزة الذكية',
    wearablesSub: 'رفيق يومك',
    productsEyebrow: 'اختيارات فريقنا',
    productsTitle: 'الأفضل، ببساطة.',
    productsSub: 'أجهزة نثق بها — ونعرف لماذا تستحق.',
    allProducts: 'الكل',
    filterPhones: 'جوالات',
    filterLaptops: 'لابتوبات',
    filterAudio: 'صوتيات',
    filterWearables: 'أجهزة ذكية',
    best: 'الأكثر مبيعاً',
    new: 'وصل حديثاً',
    offer: 'سعر مميز',
    reviews: 'تقييم',
    addToCart: 'أضف للسلة',
    added: 'أُضيفت للسلة',
    compare: 'قارن',
    compareLabel: 'قارن المنتجات',
    compareHint: 'اختر حتى منتجين',
    compareSelected: 'منتجات مختارة',
    clear: 'إزالة الكل',
    compareDemo: 'المقارنة هنا للتجربة فقط',
    cart: 'السلة',
    cartTitle: 'سلتك',
    cartEmpty: 'ابدأ باكتشاف اختياراتنا المميزة.',
    cartDemo: 'هذه تجربة للواجهة — لا تتم أي عملية شراء.',
    close: 'إغلاق',
    promoEyebrow: 'قرار أوضح. اختيار أفضل.',
    promoTitle: 'تقارن المواصفات؟<br /><span>نختصر عليك.</span>',
    promoText:
      'ضع الأجهزة جنباً إلى جنب، وافهم الفرق الحقيقي بين كل خيار — في شاشة واحدة وبكلام واضح.',
    promoAction: 'جرّب المقارنة',
    promoNote: 'مقارنة سهلة · بلا مصطلحات معقدة',
    assistantEyebrow: 'رفيق اختيارك الذكي',
    assistantTitle: 'قل لنا ما تحتاج.<br />نجد لك <span>الأنسب.</span>',
    assistantText:
      'محتار بين الخيارات؟ اكتب استخدامك وميزانيتك، ودعنا نساعدك على تضييق الخيارات.',
    assistantPlaceholder: 'مثال: لابتوب خفيف للدراسة...',
    assistantAction: 'اسأل SPECOR',
    assistantDemo: 'مساعد تجريبي · الإجابات التوضيحية لا تعتمد على بيانات مباشرة',
    suggestionOne: 'جوال للتصوير',
    suggestionTwo: 'سماعات للعمل',
    assistantReply:
      'بداية ممتازة! حدّد ميزانيتك والاستخدام الأهم لك، ثم قارن خياراتنا المعروضة لتجد ما يناسبك.',
    trustTitle: 'تسوّق وأنت مطمئن.',
    trustSub: 'تجربة واضحة من أول نقرة إلى بابك.',
    shippingTitle: 'توصيل سريع',
    shippingText: 'توصيل مجاني للطلبات فوق 500 ر.س',
    genuineTitle: 'منتجات أصلية',
    genuineText: 'كل جهاز موثوق ومختار بعناية',
    supportTitle: 'نحن معك',
    supportText: 'مساعدة واضحة قبل وبعد اختيارك',
    qualityTitle: 'اختيار يستاهل',
    qualityText: 'مواصفات نراجعها لتشتري بوعي',
    footerText: 'تقنية تستاهل وقتك. واختيار يستاهل ثقتك.',
    footerExplore: 'اكتشف',
    footerHelp: 'نحن هنا للمساعدة',
    footerAbout: 'عن SPECOR',
    footerContact: 'تواصل معنا',
    footerFaq: 'الأسئلة الشائعة',
    footerPolicy: 'سياسة الخصوصية',
    rights: '© 2025 SPECOR. جميع الحقوق محفوظة.',
    noResults: 'لم نجد منتجات تطابق بحثك.',
    maxCompare: 'يمكنك اختيار منتجين للمقارنة.',
    demoToast: 'تمت الإضافة — تجربة واجهة فقط',
    menu: 'القائمة',
    scroll: 'اكتشف المزيد',
  },
  en: {
    announcement: 'Free delivery on orders over SAR 500 · Shop with confidence at SPECOR',
    navPhones: 'Phones',
    navComputers: 'Computers',
    navAudio: 'Audio',
    navWearables: 'Wearables',
    searchPlaceholder: 'Search for your next device...',
    language: 'العربية',
    heroEyebrow: 'A smarter way to find your next thing',
    heroTitle: 'Tech that<br /><span>gets you.</span>',
    heroDescription:
      'Discover devices worth owning. Compare the details, understand your options, and choose with confidence — without the noise.',
    heroAction: 'Explore products',
    heroSecondary: 'How we help',
    heroNote: 'Better picks. A better way to shop.',
    heroTag: 'This week’s favourite',
    heroProduct: 'iPhone 16 Pro',
    heroPrice: 'From SAR 4,699',
    categoriesEyebrow: 'Find your kind of tech',
    categoriesTitle: 'Made for your moments.',
    categoriesSub: 'Everything you need, thoughtfully picked.',
    phones: 'Phones',
    phonesSub: 'Stay connected',
    laptops: 'Laptops',
    laptopsSub: 'Make room for more',
    audio: 'Audio',
    audioSub: 'Feel every note',
    wearables: 'Wearables',
    wearablesSub: 'Your everyday companion',
    productsEyebrow: 'Handpicked by our team',
    productsTitle: 'The good stuff.',
    productsSub: 'Devices we trust — and know why they’re worth it.',
    allProducts: 'All',
    filterPhones: 'Phones',
    filterLaptops: 'Laptops',
    filterAudio: 'Audio',
    filterWearables: 'Wearables',
    best: 'Bestseller',
    new: 'Just in',
    offer: 'Great price',
    reviews: 'reviews',
    addToCart: 'Add to bag',
    added: 'Added to bag',
    compare: 'Compare',
    compareLabel: 'Compare products',
    compareHint: 'Choose up to two',
    compareSelected: 'selected',
    clear: 'Clear all',
    compareDemo: 'Comparison is a demo interaction',
    cart: 'Bag',
    cartTitle: 'Your bag',
    cartEmpty: 'Start exploring our handpicked favourites.',
    cartDemo: 'This is a frontend demo — no purchase will be made.',
    close: 'Close',
    promoEyebrow: 'A clearer decision. A better pick.',
    promoTitle: 'Comparing specs?<br /><span>We make it simple.</span>',
    promoText:
      'Put devices side by side and see what really sets them apart — one screen, plain language.',
    promoAction: 'Try comparing',
    promoNote: 'Easy comparisons · No confusing jargon',
    assistantEyebrow: 'Your smart shopping companion',
    assistantTitle: 'Tell us what matters.<br /><span>We’ll help you find it.</span>',
    assistantText:
      'Not sure which one to choose? Tell us how you’ll use it and your budget. We’ll help narrow things down.',
    assistantPlaceholder: 'Try: a lightweight laptop for school...',
    assistantAction: 'Ask SPECOR',
    assistantDemo: 'Demo assistant · Illustrative answers, not live product data',
    suggestionOne: 'A phone for photos',
    suggestionTwo: 'Headphones for work',
    assistantReply:
      'A great place to start! Set your budget and top priority, then compare our featured picks to find your fit.',
    trustTitle: 'Shop with peace of mind.',
    trustSub: 'A clearer experience, from the first click to your door.',
    shippingTitle: 'Fast delivery',
    shippingText: 'Free shipping on orders over SAR 500',
    genuineTitle: 'Genuine products',
    genuineText: 'Every device is trusted and carefully picked',
    supportTitle: 'Here for you',
    supportText: 'Clear guidance before and after your choice',
    qualityTitle: 'Picks that make sense',
    qualityText: 'Specs we review, so you can shop informed',
    footerText: 'Technology worth your time. Choices worth your trust.',
    footerExplore: 'Explore',
    footerHelp: 'Here to help',
    footerAbout: 'About SPECOR',
    footerContact: 'Contact us',
    footerFaq: 'FAQs',
    footerPolicy: 'Privacy policy',
    rights: '© 2025 SPECOR. All rights reserved.',
    noResults: 'No products match your search.',
    maxCompare: 'Choose up to two products to compare.',
    demoToast: 'Added — frontend demo only',
    menu: 'Menu',
    scroll: 'Scroll to explore',
  },
} as const;

const categoryFilters: { id: CategoryId; key: keyof typeof copy.en }[] = [
  { id: 'all', key: 'allProducts' },
  { id: 'phones', key: 'filterPhones' },
  { id: 'laptops', key: 'filterLaptops' },
  { id: 'audio', key: 'filterAudio' },
  { id: 'wearables', key: 'filterWearables' },
];

function formatPrice(price: number, language: Language) {
  return new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-SA').format(price);
}

export default function App() {
  const [language, setLanguage] = useState<Language>('ar');
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [compared, setCompared] = useState<number[]>([]);
  const [toast, setToast] = useState('');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [assistantAsked, setAssistantAsked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isArabic = language === 'ar';
  const t = copy[language];

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category;
      const matchesSearch =
        !query ||
        `${product.name} ${product.nameAr} ${product.detail} ${product.detailAr}`
          .toLocaleLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const toggleCompare = (id: number) => {
    setCompared((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 2) {
        notify(t.maxCompare);
        return current;
      }
      return [...current, id];
    });
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  const categories = [
    { id: 'phones' as const, icon: Smartphone, title: t.phones, sub: t.phonesSub, tone: 'category-card-blush' },
    { id: 'laptops' as const, icon: Laptop, title: t.laptops, sub: t.laptopsSub, tone: 'category-card-blue' },
    { id: 'audio' as const, icon: Headphones, title: t.audio, sub: t.audioSub, tone: 'category-card-peach' },
    { id: 'wearables' as const, icon: Watch, title: t.wearables, sub: t.wearablesSub, tone: 'category-card-green' },
  ];

  return (
    <main dir={isArabic ? 'rtl' : 'ltr'} lang={language} className="storefront">
      <div className="announcement">
        <span className="announcement-spark"><Zap size={13} fill="currentColor" /></span>
        <p>{t.announcement}</p>
        <ArrowUpLeft className="announcement-arrow" size={14} aria-hidden="true" />
      </div>

      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="mobile-menu icon-button"
            aria-label={t.menu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <a className="brand" href="#" aria-label="SPECOR home">
            <span className="brand-mark"><span /></span>
            <span className="brand-word">SPECOR<span className="brand-period">.</span></span>
          </a>

          <nav className={`main-nav ${menuOpen ? 'main-nav-open' : ''}`} aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}>
            <button type="button" onClick={() => scrollTo('categories')}>{t.navPhones}</button>
            <button type="button" onClick={() => { setCategory('laptops'); scrollTo('products'); }}>{t.navComputers}</button>
            <button type="button" onClick={() => { setCategory('audio'); scrollTo('products'); }}>{t.navAudio}</button>
            <button type="button" onClick={() => { setCategory('wearables'); scrollTo('products'); }}>{t.navWearables}</button>
          </nav>

          <label className="header-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); if (event.target.value) scrollTo('products'); }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
            />
            <span className="search-shortcut">⌘ K</span>
          </label>

          <div className="header-actions">
            <button
              type="button"
              className="language-toggle"
              onClick={() => setLanguage(isArabic ? 'en' : 'ar')}
              aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              <span className="language-globe">文</span>{t.language}
            </button>
            <span className="header-divider" aria-hidden="true" />
            <button
              type="button"
              className="bag-button icon-button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`${t.cart}${cartCount ? `, ${cartCount}` : ''}`}
            >
              <ShoppingBag size={20} />
              <span className="bag-label">{t.cart}</span>
              {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
            </button>
          </div>
        </div>
        <div className="mobile-search-wrap">
          <label className="header-search mobile-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); if (event.target.value) scrollTo('products'); }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
            />
          </label>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow eyebrow-light"><span className="eyebrow-dot" />{t.heroEyebrow}</div>
            <h1 dangerouslySetInnerHTML={{ __html: t.heroTitle }} />
            <p className="hero-description">{t.heroDescription}</p>
            <div className="hero-actions">
              <button type="button" className="button button-lime" onClick={() => scrollTo('products')}>
                {t.heroAction} {isArabic ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
              </button>
              <button type="button" className="hero-text-link" onClick={() => scrollTo('assistant')}>
                <span className="play-icon"><Sparkles size={15} /></span>{t.heroSecondary}
              </button>
            </div>
            <div className="hero-footnote">
              <span className="footnote-line" />
              <span>{t.heroNote}</span>
              <span className="hero-stars"><Star size={13} fill="currentColor" /> 4.9/5</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-visual-label"><span className="pulse-dot" /> SPECOR SELECT</div>
            <div className="hero-phone-frame">
              <img
                src="https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=90"
                alt={isArabic ? 'هاتف ذكي بتصميم أنيق' : 'A premium smartphone'}
              />
            </div>
            <div className="hero-floating-card">
              <div className="floating-icon"><BadgeCheck size={18} /></div>
              <div><small>{t.heroTag}</small><strong>{t.heroProduct}</strong><span>{t.heroPrice}</span></div>
              <div className="floating-arrow">{isArabic ? <ArrowDownLeft size={17} /> : <ArrowDownLeft size={17} />}</div>
            </div>
            <div className="hero-side-note"><span>01</span><span className="side-note-line" /><span>04</span></div>
          </div>
        </div>
        <button type="button" className="scroll-cue" onClick={() => scrollTo('categories')}>
          <span>{t.scroll}</span><span className="scroll-cue-line" />
        </button>
      </section>

      <section className="category-section section-shell" id="categories">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" />{t.categoriesEyebrow}</p>
            <h2>{t.categoriesTitle}</h2>
          </div>
          <p className="section-subtitle">{t.categoriesSub}</p>
        </div>
        <div className="category-grid">
          {categories.map(({ id, icon: Icon, title, sub, tone }, index) => (
            <button
              className={`category-card ${tone}`}
              key={id}
              type="button"
              onClick={() => { setCategory(id); scrollTo('products'); }}
              aria-label={`${title} — ${sub}`}
            >
              <span className="category-number">0{index + 1}</span>
              <span className="category-icon"><Icon size={28} strokeWidth={1.6} /></span>
              <span className="category-card-copy"><strong>{title}</strong><small>{sub}</small></span>
              <span className="category-arrow">{isArabic ? <ArrowUpLeft size={18} /> : <ArrowUpRight size={18} />}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="products-section section-shell" id="products">
        <div className="section-heading products-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" />{t.productsEyebrow}</p>
            <h2>{t.productsTitle}</h2>
            <p className="section-subtitle products-subtitle">{t.productsSub}</p>
          </div>
          <button type="button" className="filter-utility" onClick={() => { setCategory('all'); setSearch(''); }}>
            <SlidersHorizontal size={16} /> {isArabic ? 'إعادة ضبط' : 'Reset filters'}
          </button>
        </div>
        <div className="product-toolbar">
          <div className="filter-tabs" role="group" aria-label={isArabic ? 'تصفية حسب الفئة' : 'Filter by category'}>
            {categoryFilters.map(({ id, key }) => (
              <button
                key={id}
                type="button"
                className={`filter-tab ${category === id ? 'filter-tab-active' : ''}`}
                onClick={() => setCategory(id)}
                aria-pressed={category === id}
              >
                {t[key]}
              </button>
            ))}
          </div>
          <span className="result-count">{formatPrice(visibleProducts.length, language)} {isArabic ? 'منتجات' : 'curated picks'}</span>
        </div>

        {visibleProducts.length ? (
          <div className="product-grid">
            {visibleProducts.map((product) => {
              const isFavorite = favorites.includes(product.id);
              const isCompared = compared.includes(product.id);
              const badge = product.badge === 'best' ? t.best : product.badge === 'new' ? t.new : product.badge === 'offer' ? t.offer : '';
              return (
                <article className="product-card" key={product.id}>
                  <div className={`product-image ${product.tone}`}>
                    {badge && <span className={`product-badge badge-${product.badge}`}>{badge}</span>}
                    <button
                      type="button"
                      className={`favorite-button ${isFavorite ? 'favorite-active' : ''}`}
                      onClick={() => setFavorites((current) => isFavorite ? current.filter((id) => id !== product.id) : [...current, product.id])}
                      aria-label={isFavorite ? (isArabic ? 'إزالة من المفضلة' : 'Remove from favourites') : (isArabic ? 'أضف للمفضلة' : 'Add to favourites')}
                      aria-pressed={isFavorite}
                    >
                      <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                    </button>
                    <img src={product.image} alt={isArabic ? product.nameAr : product.name} loading="lazy" />
                    <button
                      type="button"
                      className={`compare-chip ${isCompared ? 'compare-chip-active' : ''}`}
                      onClick={() => toggleCompare(product.id)}
                      aria-pressed={isCompared}
                    >
                      {isCompared ? <Check size={13} /> : <ArrowUpLeft size={13} />}
                      {isCompared ? (isArabic ? 'تم الاختيار' : 'Selected') : t.compare}
                    </button>
                  </div>
                  <div className="product-info">
                    <div className="product-rating"><Star size={13} fill="currentColor" /><b>{product.rating}</b><span>({formatPrice(product.reviews, language)} {t.reviews})</span></div>
                    <h3>{isArabic ? product.nameAr : product.name}</h3>
                    <p className="product-detail">{isArabic ? product.detailAr : product.detail}</p>
                    <div className="product-purchase">
                      <div className="price-wrap">
                        <strong>{formatPrice(product.price, language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong>
                        {product.oldPrice && <del>{formatPrice(product.oldPrice, language)}</del>}
                      </div>
                      <button
                        type="button"
                        className="add-button"
                        onClick={() => { setCartCount((count) => count + 1); notify(t.demoToast); }}
                        aria-label={`${t.addToCart}: ${isArabic ? product.nameAr : product.name}`}
                      >
                        <ShoppingBag size={17} /><span>{t.addToCart}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-results">
            <Search size={25} /><p>{t.noResults}</p>
            <button type="button" onClick={() => { setSearch(''); setCategory('all'); }}>{isArabic ? 'عرض كل المنتجات' : 'Show all products'}</button>
          </div>
        )}
      </section>

      <section className="compare-section">
        <div className="compare-content">
          <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" />{t.promoEyebrow}</p>
          <h2 dangerouslySetInnerHTML={{ __html: t.promoTitle }} />
          <p className="compare-description">{t.promoText}</p>
          <button type="button" className="button button-lime" onClick={() => scrollTo('products')}>
            {t.promoAction} {isArabic ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
          </button>
          <p className="compare-note"><Check size={14} />{t.promoNote}</p>
        </div>
        <div className="compare-art" aria-hidden="true">
          <div className="compare-card compare-card-back">
            <span className="compare-card-label">SPECOR SELECT</span><div className="compare-phone-mini mini-back" />
            <span className="compare-card-line" /><span className="compare-card-line short" />
          </div>
          <div className="compare-card compare-card-front">
            <div className="compare-card-top"><span className="compare-card-label">{isArabic ? 'مقارنة ذكية' : 'SMART COMPARISON'}</span><span className="compare-card-dots">•••</span></div>
            <div className="compare-devices">
              <div className="compare-device"><div className="compare-phone-mini mini-one" /><b>Device A</b><span className="compare-check"><Check size={12} /></span></div>
              <div className="compare-vs">VS</div>
              <div className="compare-device"><div className="compare-phone-mini mini-two" /><b>Device B</b><span className="compare-check"><Check size={12} /></span></div>
            </div>
            <div className="compare-bars"><span /><span /><span /></div>
            <div className="compare-card-footer"><span>{isArabic ? 'الأداء' : 'Performance'}</span><span className="compare-bar-track"><i /></span><span>94%</span></div>
          </div>
          <div className="compare-sparkle sparkle-top"><Sparkles size={18} /></div>
          <div className="compare-sparkle sparkle-bottom"><Sparkles size={14} /></div>
        </div>
      </section>

      <section className="assistant-section section-shell" id="assistant">
        <div className="assistant-copy">
          <p className="eyebrow"><span className="eyebrow-dot" />{t.assistantEyebrow}</p>
          <h2 dangerouslySetInnerHTML={{ __html: t.assistantTitle }} />
          <p className="assistant-description">{t.assistantText}</p>
          <div className="assistant-suggestions">
            <button type="button" onClick={() => { setAssistantPrompt(t.suggestionOne); setAssistantAsked(false); }}>{t.suggestionOne}<ArrowUpLeft size={13} /></button>
            <button type="button" onClick={() => { setAssistantPrompt(t.suggestionTwo); setAssistantAsked(false); }}>{t.suggestionTwo}<ArrowUpLeft size={13} /></button>
          </div>
        </div>
        <div className="assistant-widget">
          <div className="assistant-widget-head">
            <div className="assistant-avatar"><Sparkles size={18} /></div>
            <div><strong>SPECOR <span>AI</span></strong><small><span className="online-dot" />{isArabic ? 'جاهز لمساعدتك' : 'Ready to help'}</small></div>
            <CircleHelp className="assistant-help" size={17} />
          </div>
          <div className="assistant-chat">
            <div className="assistant-welcome">
              <span className="welcome-spark"><Sparkles size={14} /></span>
              <p>{isArabic ? 'أهلاً! ما الجهاز الذي تبحث عنه؟' : 'Hi there! What kind of device are you looking for?'}</p>
            </div>
            {assistantAsked && (
              <>
                <div className="assistant-user-message">{assistantPrompt}</div>
                <div className="assistant-response"><Sparkles size={14} /><p>{t.assistantReply}</p></div>
              </>
            )}
          </div>
          <form
            className="assistant-input-wrap"
            onSubmit={(event) => { event.preventDefault(); if (assistantPrompt.trim()) setAssistantAsked(true); }}
          >
            <input
              value={assistantPrompt}
              onChange={(event) => { setAssistantPrompt(event.target.value); setAssistantAsked(false); }}
              placeholder={t.assistantPlaceholder}
              aria-label={t.assistantPlaceholder}
            />
            <button type="submit" aria-label={t.assistantAction} disabled={!assistantPrompt.trim()}>
              {isArabic ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
            </button>
          </form>
          <p className="assistant-demo-note"><span className="demo-info">i</span>{t.assistantDemo}</p>
        </div>
      </section>

      <section className="trust-section">
        <div className="trust-heading">
          <p className="eyebrow"><span className="eyebrow-dot" />{isArabic ? 'ثقة من البداية' : 'Confidence from the start'}</p>
          <h2>{t.trustTitle}</h2>
          <p>{t.trustSub}</p>
        </div>
        <div className="trust-grid">
          {[
            { icon: Truck, title: t.shippingTitle, text: t.shippingText },
            { icon: ShieldCheck, title: t.genuineTitle, text: t.genuineText },
            { icon: MessageCircle, title: t.supportTitle, text: t.supportText },
            { icon: PackageCheck, title: t.qualityTitle, text: t.qualityText },
          ].map(({ icon: Icon, title, text }) => (
            <div className="trust-item" key={title}>
              <span className="trust-icon"><Icon size={21} strokeWidth={1.7} /></span>
              <div><strong>{title}</strong><p>{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand-block">
            <a className="brand brand-footer" href="#" aria-label="SPECOR home">
              <span className="brand-mark"><span /></span><span className="brand-word">SPECOR<span className="brand-period">.</span></span>
            </a>
            <p>{t.footerText}</p>
            <div className="footer-socials" aria-label={isArabic ? 'تابعنا' : 'Follow us'}>
              <a href="#products" aria-label="Instagram">ig</a><a href="#products" aria-label="X">x</a><a href="#products" aria-label="TikTok">tk</a>
            </div>
          </div>
          <div className="footer-links">
            <div><h3>{t.footerExplore}</h3><button onClick={() => scrollTo('categories')}>{t.navPhones}</button><button onClick={() => scrollTo('products')}>{t.productsTitle}</button><button onClick={() => scrollTo('assistant')}>{t.assistantEyebrow}</button></div>
            <div><h3>{t.footerHelp}</h3><button onClick={() => notify(t.cartDemo)}>{t.footerContact}</button><button onClick={() => notify(t.cartDemo)}>{t.footerFaq}</button><button onClick={() => notify(t.cartDemo)}>{t.footerPolicy}</button></div>
          </div>
          <div className="footer-newsletter">
            <span className="newsletter-icon"><Sparkles size={18} /></span>
            <h3>{isArabic ? 'اختيارات أذكى، إلى بريدك.' : 'Smarter picks, in your inbox.'}</h3>
            <p>{isArabic ? 'قريباً — نجهز لك الأفضل.' : 'Coming soon — we’re curating the good stuff.'}</p>
            <button type="button" onClick={() => notify(isArabic ? 'قريباً — سنخبرك عند الإطلاق.' : 'Coming soon — stay tuned.')}>
              {isArabic ? 'أخبرني عند الإطلاق' : 'Notify me at launch'} {isArabic ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{t.rights}</span>
          <span className="footer-slogan">Shop Smarter. Choose Better.</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            {isArabic ? 'العودة للأعلى' : 'Back to top'} <ArrowUpLeft size={14} />
          </button>
        </div>
      </footer>

      {compared.length > 0 && (
        <div className="compare-tray" role="status">
          <span className="tray-icon"><SlidersHorizontal size={17} /></span>
          <div className="tray-copy"><strong>{t.compareLabel}</strong><span>{formatPrice(compared.length, language)} {t.compareSelected}</span></div>
          <span className="tray-product-names">
            {compared.map((id) => {
              const product = products.find((item) => item.id === id);
              return product ? (isArabic ? product.nameAr : product.name) : '';
            }).join(' · ')}
          </span>
          <button type="button" className="tray-compare" onClick={() => notify(t.compareDemo)}>
            {isArabic ? 'قارن الآن' : 'Compare now'} {isArabic ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
          </button>
          <button type="button" className="tray-clear" onClick={() => setCompared([])}>{t.clear}</button>
          <button type="button" className="tray-close icon-button" onClick={() => setCompared([])} aria-label={t.close}><X size={16} /></button>
        </div>
      )}

      {isCartOpen && (
        <div className="drawer-backdrop" onClick={() => setIsCartOpen(false)}>
          <aside className="cart-drawer" onClick={(event) => event.stopPropagation()} aria-label={t.cartTitle} role="dialog" aria-modal="true">
            <div className="drawer-heading"><h2>{t.cartTitle}<span>{cartCount}</span></h2><button className="icon-button" type="button" onClick={() => setIsCartOpen(false)} aria-label={t.close}><X size={20} /></button></div>
            <div className="drawer-content">
              <div className="drawer-bag-icon"><ShoppingBag size={29} /></div>
              <h3>{cartCount ? (isArabic ? 'اختيار رائع!' : 'Great choice!') : (isArabic ? 'سلتك جاهزة لاكتشافاتك.' : 'Your bag is ready for discovery.')}</h3>
              <p>{cartCount ? (isArabic ? `لديك ${formatPrice(cartCount, language)} منتجات في سلتك التجريبية.` : `You have ${cartCount} item${cartCount > 1 ? 's' : ''} in your demo bag.`) : t.cartEmpty}</p>
              <span className="drawer-demo-note"><CircleHelp size={14} />{t.cartDemo}</span>
              <button type="button" className="button button-ink" onClick={() => setIsCartOpen(false)}>{t.heroAction}<ArrowRight size={16} /></button>
            </div>
          </aside>
        </div>
      )}

      {toast && <div className="toast-message" role="status"><Check size={16} />{toast}</div>}
    </main>
  );
}
