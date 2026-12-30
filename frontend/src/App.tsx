import { useEffect, useMemo, useState } from 'react';
import AdminPanel from './components/AdminPanel';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BatteryCharging,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Camera,
  Heart,
  Gamepad2,
  Headphones,
  Grid2X2,
  Laptop,
  LogOut,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Smartphone,
  Star,
  Sun,
  Truck,
  Tablet,
  Router,
  UserRound,
  Watch,
  X,
  Zap,
} from 'lucide-react';

type Language = 'ar' | 'en';
type Theme = 'light' | 'dark';
type CategoryId = 'all' | string;
type StoreCategory = {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  sort_order?: number;
};

type Product = {
  id: number;
  variantId?: number;
  slug?: string;
  name: string;
  nameAr: string;
  detail: string;
  detailAr: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: string;
  reviews: number;
  badge?: 'new' | 'best' | 'offer';
  image: string;
  images?: string[];
  description?: string;
  descriptionAr?: string;
  specifications?: Record<string, unknown>;
  tone: string;
  variants?: Array<{ id: number; name: string; price: number; oldPrice?: number; stock: number }>;
};

type ApiUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  is_staff: boolean;
};

type ApiAddress = {
  id: number;
  label: string;
  recipient_name: string;
  phone: string;
  country: string;
  city: string;
  area: string;
  street_address: string;
  building_details: string;
  is_default: boolean;
};

type ApiCartItem = {
  id: number;
  variant: number;
  sku: string;
  variant_name: string;
  product: { name_ar: string; name_en: string; images: Array<{ image_url: string }> };
  quantity: number;
  unit_price: string;
  line_total: string;
  available_quantity: number;
};

type ApiCart = {
  id: number;
  item_count: number;
  subtotal: string;
  items: ApiCartItem[];
};

type ApiOrder = {
  id: number;
  order_number: string;
  status: string;
  total: string;
  currency: string;
  created_at: string;
  items: Array<{ product_name: string; quantity: number }>;
};

const fallbackProducts: Product[] = [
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
  {
    id: 5,
    name: 'Samsung Galaxy S25 Ultra',
    nameAr: 'سامسونج جالكسي S25 Ultra',
    detail: '512GB · Titanium Silver',
    detailAr: '512 جيجابايت · تيتانيوم فضي',
    category: 'phones',
    price: 5299,
    oldPrice: 5699,
    rating: '4.8',
    reviews: 96,
    badge: 'offer',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-lilac',
  },
  {
    id: 6,
    name: 'Google Pixel 9 Pro',
    nameAr: 'جوجل بكسل 9 برو',
    detail: '256GB · Hazel',
    detailAr: '256 جيجابايت · رمادي هادئ',
    category: 'phones',
    price: 3999,
    rating: '4.7',
    reviews: 61,
    badge: 'new',
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-peach',
  },
  {
    id: 7,
    name: 'Dell XPS 14',
    nameAr: 'ديل XPS 14',
    detail: 'Core Ultra 7 · 32GB · 1TB',
    detailAr: 'معالج Ultra 7 · 32 جيجابايت · 1 تيرابايت',
    category: 'laptops',
    price: 7499,
    oldPrice: 7999,
    rating: '4.8',
    reviews: 54,
    badge: 'offer',
    image: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-blue',
  },
  {
    id: 8,
    name: 'ASUS ROG Zephyrus',
    nameAr: 'أسوس ROG زيفيروس',
    detail: 'RTX 4070 · Ryzen 9',
    detailAr: 'RTX 4070 · Ryzen 9',
    category: 'laptops',
    price: 8499,
    rating: '4.9',
    reviews: 47,
    badge: 'best',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-lilac',
  },
  {
    id: 9,
    name: 'Bose QuietComfort',
    nameAr: 'بوز QuietComfort',
    detail: 'Premium wireless comfort',
    detailAr: 'راحة لاسلكية فاخرة',
    category: 'audio',
    price: 1199,
    oldPrice: 1399,
    rating: '4.7',
    reviews: 188,
    badge: 'offer',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-peach',
  },
  {
    id: 10,
    name: 'Marshall Major V',
    nameAr: 'مارشال Major V',
    detail: '100-hour wireless listening',
    detailAr: '100 ساعة استماع لاسلكي',
    category: 'audio',
    price: 699,
    rating: '4.6',
    reviews: 92,
    image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-green',
  },
  {
    id: 11,
    name: 'Samsung Galaxy Watch 7',
    nameAr: 'سامسونج جالكسي Watch 7',
    detail: '44mm · Sapphire Crystal',
    detailAr: '44 ملم · زجاج ياقوتي',
    category: 'wearables',
    price: 1499,
    oldPrice: 1699,
    rating: '4.7',
    reviews: 67,
    badge: 'offer',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-blue',
  },
  {
    id: 12,
    name: 'Garmin Venu 3',
    nameAr: 'جارمن Venu 3',
    detail: 'Health · GPS · 14-day battery',
    detailAr: 'صحة · GPS · بطارية 14 يوماً',
    category: 'wearables',
    price: 2199,
    rating: '4.8',
    reviews: 39,
    badge: 'new',
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=85',
    tone: 'product-tone-lilac',
  },
];

function iconForCategory(slug: string) {
  switch (slug) {
    case 'phones': return Smartphone;
    case 'laptops': return Laptop;
    case 'audio': return Headphones;
    case 'wearables': return Watch;
    case 'tablets': return Tablet;
    case 'gaming': return Gamepad2;
    case 'cameras': return Camera;
    case 'networking': return Router;
    default: return Grid2X2;
  }
}

const fallbackCategories: StoreCategory[] = [
  { id: 1, slug: 'phones', name_ar: 'الجوالات', name_en: 'Phones', description_ar: 'تواصل بلا حدود', description_en: 'Stay connected' },
  { id: 2, slug: 'laptops', name_ar: 'اللابتوبات', name_en: 'Laptops', description_ar: 'أنجز أكثر، أينما كنت', description_en: 'Make room for more' },
  { id: 3, slug: 'audio', name_ar: 'الصوتيات', name_en: 'Audio', description_ar: 'عِش كل نغمة', description_en: 'Feel every note' },
  { id: 4, slug: 'wearables', name_ar: 'الأجهزة الذكية', name_en: 'Wearables', description_ar: 'رفيق يومك', description_en: 'Your everyday companion' },
  { id: 5, slug: 'tablets', name_ar: 'الأجهزة اللوحية', name_en: 'Tablets', description_ar: 'شاشتك أينما كنت', description_en: 'Create and enjoy anywhere' },
  { id: 6, slug: 'gaming', name_ar: 'الألعاب', name_en: 'Gaming', description_ar: 'جاهز لمنافسات أقوى', description_en: 'Built for serious gaming' },
  { id: 7, slug: 'cameras', name_ar: 'الكاميرات', name_en: 'Cameras', description_ar: 'التقط اللحظة باحتراف', description_en: 'Capture every detail' },
  { id: 8, slug: 'networking', name_ar: 'الشبكات والراوترات', name_en: 'Networking', description_ar: 'اتصال أسرع وأوسع', description_en: 'Fast and reliable connectivity' },
];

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
    compareDemo: 'مقارنة مواصفات فعلية',
    cart: 'السلة',
    cartTitle: 'سلتك',
    cartEmpty: 'ابدأ باكتشاف اختياراتنا المميزة.',
    cartDemo: 'تنفيذ السلة والطلبات مرتبط بقاعدة البيانات.',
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
    assistantDemo: 'مساعد مبني على كتالوج المتجر الفعلي',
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
    demoToast: 'تمت الإضافة إلى السلة',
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
    compareDemo: 'Real product specification comparison',
    cart: 'Bag',
    cartTitle: 'Your bag',
    cartEmpty: 'Start exploring our handpicked favourites.',
    cartDemo: 'Cart and checkout are connected to the live database.',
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
    assistantDemo: 'Recommendations use the live store catalog',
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
    demoToast: 'Added to bag',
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

function fallbackProductImage(title: string) {
  const safeTitle = title.replace(/[<>&"']/g, '').slice(0, 42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ebe5f4"/><stop offset="1" stop-color="#d9d1ea"/></linearGradient></defs><rect width="900" height="900" rx="72" fill="url(#g)"/><circle cx="450" cy="390" r="230" fill="#fff" opacity=".45"/><rect x="270" y="260" width="360" height="270" rx="48" fill="#7044ec" opacity=".16"/><text x="450" y="430" text-anchor="middle" fill="#7044ec" font-family="Arial" font-size="38" font-weight="700">SPECOR</text><text x="450" y="680" text-anchor="middle" fill="#4b4f63" font-family="Arial" font-size="30">${safeTitle}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function useCatalog() {
  const [products, setProducts] = useState(fallbackProducts);

  useEffect(() => {
    let active = true;
    fetch('/api/catalog/products/?page_size=100')
      .then((response) => {
        if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
        return response.json();
      })
      .then((payload: { results?: Array<Record<string, unknown>> }) => {
        if (!active || !Array.isArray(payload.results)) return;
        const catalog = payload.results.flatMap((item): Product[] => {
          const variants = item.variants as Array<Record<string, unknown>> | undefined;
          const variant = variants?.find((entry) => entry.is_active !== false) ?? variants?.[0];
          const category = item.category as Record<string, unknown> | undefined;
          if (!variant || typeof item.id !== 'number' || typeof item.name_en !== 'string') return [];
          const categoryName = category?.slug;
          if (typeof categoryName !== 'string') return [];
          const imageList = item.images as Array<Record<string, unknown>> | undefined;
          const image = imageList?.find((entry) => entry.is_primary) ?? imageList?.[0];
          return [{
            id: item.id,
            variantId: typeof variant.id === 'number' ? variant.id : undefined,
            slug: typeof item.slug === 'string' ? item.slug : undefined,
            name: item.name_en,
            nameAr: typeof item.name_ar === 'string' ? item.name_ar : item.name_en,
            detail: typeof variant.variant_name === 'string' ? variant.variant_name : '',
            detailAr: typeof item.description_ar === 'string' ? item.description_ar : '',
            category: categoryName,
            price: Number(variant.price),
            oldPrice: variant.compare_at_price ? Number(variant.compare_at_price) : undefined,
            rating: typeof item.rating === 'number' ? item.rating.toFixed(1) : '—',
            reviews: typeof item.reviews_count === 'number' ? item.reviews_count : 0,
            badge: variant.compare_at_price ? 'offer' : undefined,
            image: typeof image?.image_url === 'string' ? image.image_url : '',
            images: (imageList || []).map((entry) => typeof entry.image_url === 'string' ? entry.image_url : '').filter(Boolean),
            description: typeof item.description_en === 'string' ? item.description_en : '',
            descriptionAr: typeof item.description_ar === 'string' ? item.description_ar : '',
            specifications: typeof item.specifications === 'object' && item.specifications ? item.specifications as Record<string, unknown> : {},
            variants: (variants || []).flatMap((entry): Array<{ id: number; name: string; price: number; oldPrice?: number; stock: number }> => {
              if (typeof entry.id !== 'number') return [];
              return [{
                id: entry.id,
                name: typeof entry.variant_name === 'string' ? entry.variant_name : '',
                price: Number(entry.price),
                oldPrice: entry.compare_at_price ? Number(entry.compare_at_price) : undefined,
                stock: typeof entry.available_quantity === 'number' ? entry.available_quantity : 0,
              }];
            }),
            tone: 'product-tone-lilac',
          }];
        });
        if (catalog.length) setProducts(catalog);
      })
      .catch((error: unknown) => {
        console.error('Unable to load SPECOR catalog from the API; keeping local preview data.', error);
      });
    return () => { active = false; };
  }, []);


  return products;
}

function useCategories() {
  const [categories, setCategories] = useState(fallbackCategories);
  useEffect(() => {
    let active = true;
    fetch('/api/catalog/categories/')
      .then((response) => {
        if (!response.ok) throw new Error(`Category request failed (${response.status}).`);
        return response.json() as Promise<StoreCategory[]>;
      })
      .then((data) => {
        const valid = data.filter((category) =>
          typeof category.slug === 'string'
          && typeof category.name_ar === 'string'
          && typeof category.name_en === 'string'
        );
        const preferredOrder = ['phones', 'laptops', 'audio', 'wearables'];
        const hasCustomOrder = valid.some((category) => (category.sort_order || 0) !== 0);
        valid.sort((left, right) => {
          const sortDifference = (left.sort_order || 0) - (right.sort_order || 0);
          if (hasCustomOrder && sortDifference) return sortDifference;
          const leftPreferred = preferredOrder.indexOf(left.slug);
          const rightPreferred = preferredOrder.indexOf(right.slug);
          const leftRank = leftPreferred === -1 ? Number.MAX_SAFE_INTEGER : leftPreferred;
          const rightRank = rightPreferred === -1 ? Number.MAX_SAFE_INTEGER : rightPreferred;
          return leftRank - rightRank || left.name_en.localeCompare(right.name_en);
        });
        if (active && valid.length) setCategories(valid);
      })
      .catch((error: unknown) => console.error('Unable to load SPECOR categories; keeping local categories.', error));
    return () => { active = false; };
  }, []);
  return categories;
}

function ThemeToggle({ isArabic, theme, onToggle }: { isArabic: boolean; theme: Theme; onToggle: () => void }) {
  const label = theme === 'dark'
    ? (isArabic ? 'التبديل إلى الوضع الفاتح' : 'Switch to light mode')
    : (isArabic ? 'التبديل إلى الوضع الداكن' : 'Switch to dark mode');
  return (
    <button type="button" className="theme-toggle" onClick={onToggle} aria-label={label} aria-pressed={theme === 'dark'} title={label}>
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      <span>{isArabic ? (theme === 'dark' ? 'فاتح' : 'داكن') : (theme === 'dark' ? 'Light' : 'Dark')}</span>
    </button>
  );
}

function DashboardView({
  isArabic,
  theme,
  user,
  storeCategories,
  cartCount,
  comparedIds,
  onToggleCompare,
  onOpenCompare,
  onBack,
  onLogout,
  onOpenCart,
  onOpenAdmin,
  onOpenCategory,
  onAddToCart,
  onProfileUpdated,
  onToggleLanguage,
  onToggleTheme,
}: {
  isArabic: boolean;
  theme: Theme;
  user: ApiUser;
  storeCategories: StoreCategory[];
  cartCount: number;
  comparedIds: number[];
  onToggleCompare: (id: number) => void;
  onOpenCompare: () => void;
  onBack: () => void;
  onLogout: () => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onOpenCategory: (category: Exclude<CategoryId, 'all'>) => void;
  onAddToCart: (product: Product) => void;
  onProfileUpdated: (user: ApiUser) => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}) {
  const products = useCatalog();
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>('featured');
  const dashboardNavFromPath = () => {
    const match = window.location.pathname.match(/^\/dashboard\/([a-z]+)\/?$/);
    return match?.[1] || 'home';
  };
  const [activeNav, setActiveNav] = useState(dashboardNavFromPath);
  const [dashboardAdIndex, setDashboardAdIndex] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [question, setQuestion] = useState('');
  const [dashboardAnswer, setDashboardAnswer] = useState('');
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileFirstName, setProfileFirstName] = useState(user.first_name || '');
  const [profileLastName, setProfileLastName] = useState(user.last_name || '');
  const [profilePhone, setProfilePhone] = useState(user.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [addresses, setAddresses] = useState<ApiAddress[]>([]);
  const [addressEditorOpen, setAddressEditorOpen] = useState(false);
  const language: Language = isArabic ? 'ar' : 'en';
  const labels = isArabic
    ? {
        home: 'الرئيسية', categories: 'الفئات', deals: 'العروض', compare: 'المقارنة',
        orders: 'طلباتي', profile: 'حسابي', admin: 'إدارة المتجر', logout: 'تسجيل الخروج',
        search: 'ابحث عن المنتجات...', greeting: 'مرحباً بك في SPECOR',
        heroTitle: 'لابتوبات فاخرة<br />لكل احتياج', heroText: 'قوة. أداء. حرية.',
        shop: 'تسوّق اللابتوبات', categoriesTitle: 'تسوّق حسب الفئة',
        viewAll: 'عرض الكل', dealsTitle: 'أفضل العروض', add: 'أضف للسلة',
        assistant: 'المساعد الذكي', online: 'متصل الآن',
        welcome: 'أهلاً! أخبرني عمّا تبحث عنه، وسأساعدك في العثور على أفضل الخيارات.',
        placeholder: 'اكتب سؤالك هنا...', suggestionOne: 'لابتوب للبرمجة (أقل من ٤٠٠٠ ر.س)',
        suggestionTwo: 'أفضل سماعات للألعاب', suggestionThree: 'قارن بين آيفون وسامسونج',
        answer: 'اختيار رائع! حدّد ميزانيتك وأهم استخدام لك، وسأساعدك على مقارنة الخيارات المناسبة.',
        recent: 'خيارات مختارة بعناية', cart: 'السلة', greetingSmall: 'تقنيتك، على مقاسك.',
      }
    : {
        home: 'Home', categories: 'Categories', deals: 'Deals', compare: 'Compare',
        orders: 'My Orders', profile: 'Profile', admin: 'Store admin', logout: 'Sign out',
        search: 'Search for products...', greeting: 'Welcome to SPECOR',
        heroTitle: 'Premium laptops<br />for every need', heroText: 'Power. Performance. Freedom.',
        shop: 'Shop laptops', categoriesTitle: 'Shop by category',
        viewAll: 'View all', dealsTitle: 'Top deals', add: 'Add to bag',
        assistant: 'AI Assistant', online: 'Online',
        welcome: 'Hello! Tell me what you are looking for, and I’ll help you find the best options.',
        placeholder: 'Type your question...', suggestionOne: 'Laptop for coding (under $1000)',
        suggestionTwo: 'Best gaming headphones', suggestionThree: 'Compare iPhone and Samsung',
        answer: 'Great choice! Tell me your budget and priorities, and I’ll help you compare the right options.',
        recent: 'Handpicked for you', cart: 'Bag', greetingSmall: 'Technology, closer to you.',
      };
  const dashboardAds = isArabic
    ? [
        { kicker: 'عرض الموسم', title: 'لابتوبات فاخرة<br />لكل احتياج', text: 'قوة. أداء. حرية.', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=85', category: 'laptops' as const },
        { kicker: 'جوالات مختارة', title: 'تقنية أحدث<br />بتصميم أذكى', text: 'كاميرات أقوى واتصال أسرع.', image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=85', category: 'phones' as const },
        { kicker: 'صوتيات عالمية', title: 'صوت نقي<br />في كل مكان', text: 'استمع بصمت أو اعزل الضوضاء.', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=1000&q=85', category: 'audio' as const },
        { kicker: 'رفيقك الذكي', title: 'ساعة تبقيك<br />متصلًا دائماً', text: 'صحة وأداء وأسلوب واحد.', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=85', category: 'wearables' as const },
      ]
    : [
        { kicker: 'Season picks', title: 'Premium laptops<br />for every need', text: 'Power. Performance. Freedom.', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=85', category: 'laptops' as const },
        { kicker: 'Selected smartphones', title: 'Smarter technology<br />in every detail', text: 'Better cameras and faster connections.', image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=85', category: 'phones' as const },
        { kicker: 'Premium audio', title: 'Pure sound<br />anywhere', text: 'Listen freely or block distractions.', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=1000&q=85', category: 'audio' as const },
        { kicker: 'Smart companion', title: 'Stay connected<br />around the clock', text: 'Health, performance and style.', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=85', category: 'wearables' as const },
      ];
  const dashboardAd = dashboardAds[dashboardAdIndex];
  useEffect(() => {
    const timer = window.setInterval(() => {
      setDashboardAdIndex((current) => (current + 1) % dashboardAds.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [dashboardAds.length]);
  useEffect(() => {
    const syncDashboardNav = () => setActiveNav(dashboardNavFromPath());
    window.addEventListener('popstate', syncDashboardNav);
    return () => window.removeEventListener('popstate', syncDashboardNav);
  }, []);
  useEffect(() => {
    if (activeNav !== 'orders') return;
    let active = true;
    setOrdersLoading(true);
    setOrdersError('');
    fetch('/api/orders/')
      .then(async (response) => {
        if (!response.ok) throw new Error(isArabic ? 'تعذر تحميل الطلبات.' : 'Unable to load your orders.');
        return response.json() as Promise<{ results?: ApiOrder[] }>;
      })
      .then((data) => { if (active) setOrders(data.results || []); })
      .catch((error: unknown) => {
        if (active) setOrdersError(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل الطلبات.' : 'Unable to load your orders.'));
      })
      .finally(() => { if (active) setOrdersLoading(false); });
    return () => { active = false; };
  }, [activeNav, isArabic]);
  useEffect(() => {
    if (activeNav !== 'profile') return;
    let active = true;
    fetch('/api/auth/addresses/')
      .then(async (response) => {
        if (!response.ok) throw new Error(isArabic ? 'تعذر تحميل العناوين.' : 'Unable to load addresses.');
        return response.json() as Promise<ApiAddress[]>;
      })
      .then((data) => { if (active) setAddresses(data); })
      .catch((error: unknown) => { if (active) setProfileError(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل العناوين.' : 'Unable to load addresses.')); });
    return () => { active = false; };
  }, [activeNav, isArabic]);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileSaving(true);
    setProfileError('');
    try {
      const csrfResponse = await fetch('/api/auth/csrf/');
      const csrf = await csrfResponse.json() as { csrfToken: string };
      const response = await fetch('/api/auth/me/', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf.csrfToken },
        body: JSON.stringify({
          first_name: profileFirstName,
          last_name: profileLastName,
          phone: profilePhone,
        }),
      });
      if (!response.ok) throw new Error(isArabic ? 'تعذر حفظ بيانات الحساب.' : 'Unable to save account details.');
      const updated = await response.json() as ApiUser;
      onProfileUpdated(updated);
      setProfileEditing(false);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : (isArabic ? 'تعذر حفظ بيانات الحساب.' : 'Unable to save account details.'));
    } finally {
      setProfileSaving(false);
    }
  };

  const saveAddress = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileSaving(true);
    setProfileError('');
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const csrfResponse = await fetch('/api/auth/csrf/');
      const csrf = await csrfResponse.json() as { csrfToken: string };
      const response = await fetch('/api/auth/addresses/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf.csrfToken },
        body: JSON.stringify({
          ...values,
          is_default: values.is_default === 'on',
        }),
      });
      if (!response.ok) throw new Error(isArabic ? 'تعذر حفظ العنوان.' : 'Unable to save address.');
      const created = await response.json() as ApiAddress;
      setAddresses((current) => created.is_default
        ? [created, ...current.map((address) => ({ ...address, is_default: false }))]
        : [created, ...current]);
      setAddressEditorOpen(false);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : (isArabic ? 'تعذر حفظ العنوان.' : 'Unable to save address.'));
    } finally {
      setProfileSaving(false);
    }
  };
  const visibleProducts = products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch = !query || `${product.name} ${product.nameAr}`.toLocaleLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
  const activeOrderCount = orders.filter((order) => !['delivered', 'cancelled'].includes(order.status)).length;
  const categories = storeCategories.map((item) => ({
    id: item.slug,
    title: isArabic ? item.name_ar : item.name_en,
    icon: iconForCategory(item.slug),
    image: products.find((product) => product.category === item.slug)?.image || products[0].image,
  }));
  const navigateDashboard = (id: string) => {
    setActiveNav(id);
    setCategory('all');
    window.history.pushState({ dashboardNav: id }, '', id === 'home' ? '/dashboard' : `/dashboard/${id}`);
  };
  const sidebarItems = [
    { id: 'home', title: labels.home, icon: Laptop, action: () => navigateDashboard('home') },
    { id: 'categories', title: labels.categories, icon: Grid2X2, action: () => navigateDashboard('categories') },
    { id: 'deals', title: labels.deals, icon: Zap, action: () => navigateDashboard('deals') },
    { id: 'compare', title: labels.compare, icon: SlidersHorizontal, action: () => navigateDashboard('compare') },
    { id: 'orders', title: labels.orders, icon: PackageCheck, action: () => navigateDashboard('orders') },
    { id: 'profile', title: labels.profile, icon: UserRound, action: () => navigateDashboard('profile') },
    ...(user.is_staff ? [{ id: 'admin', title: labels.admin, icon: ShieldCheck, action: onOpenAdmin }] : []),
  ];

  return (
    <main className="dashboard-app" dir="ltr" lang={language}>
      <aside className="dashboard-sidebar">
        <button type="button" className="dashboard-brand" onClick={onBack} aria-label="SPECOR home">
          <span className="brand-mark"><span /></span><span className="brand-word">SPECOR</span>
        </button>
        <nav className="dashboard-nav" aria-label={isArabic ? 'القائمة الرئيسية' : 'Main menu'}>
          {sidebarItems.map(({ id, title, icon: Icon, action }) => (
            <button type="button" key={id} className={activeNav === id ? 'dashboard-nav-active' : ''} onClick={action}>
              <Icon size={18} strokeWidth={1.8} /><span>{title}</span>
            </button>
          ))}
        </nav>
        <button type="button" className="dashboard-logout" onClick={onLogout}>
          <LogOut size={18} /><span>{labels.logout}</span>
        </button>
        <div className="sidebar-bottom-note"><Sparkles size={15} />{labels.greetingSmall}</div>
      </aside>

      <section className="dashboard-workspace" dir={isArabic ? 'rtl' : 'ltr'}>
        <header className="dashboard-topbar">
          <label className="dashboard-search">
            <Search size={18} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={labels.search} />
          </label>
          <div className="dashboard-top-actions">
            <ThemeToggle isArabic={isArabic} theme={theme} onToggle={onToggleTheme} />
            <button type="button" className="dashboard-language" onClick={onToggleLanguage}>{isArabic ? 'EN' : 'عربي'}</button>
            <button
              type="button"
              className={`dashboard-icon-button notification-button ${notificationsOpen ? 'notification-open' : ''}`}
              aria-label={isArabic ? 'الإشعارات' : 'Notifications'}
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen((current) => !current);
                if (!orders.length) {
                  fetch('/api/orders/')
                    .then(async (response) => response.ok ? response.json() as Promise<{ results?: ApiOrder[] }> : { results: [] })
                    .then((data) => setOrders(data.results || []))
                    .catch(() => setOrders([]));
                }
              }}
            >
              <Bell size={20} /><span className="notification-dot" />
            </button>
            <button type="button" className="dashboard-icon-button" onClick={onOpenCart} aria-label={labels.cart}>
              <ShoppingBag size={18} />{cartCount > 0 && <span className="dashboard-cart-count">{cartCount}</span>}
            </button>
            <button type="button" className="dashboard-profile" aria-label={labels.profile} onClick={() => navigateDashboard('profile')}>
              <span className="profile-avatar">S</span>
            </button>
            {notificationsOpen && (
              <div className="notification-popover" role="dialog" aria-label={isArabic ? 'الإشعارات' : 'Notifications'}>
                <div className="notification-heading">
                  <strong>{isArabic ? 'الإشعارات' : 'Notifications'}</strong>
                  <button type="button" onClick={() => setNotificationsOpen(false)} aria-label={isArabic ? 'إغلاق' : 'Close'}><X size={14} /></button>
                </div>
                <button type="button" className="notification-item" onClick={() => { navigateDashboard('orders'); setNotificationsOpen(false); }}>
                  <span className="notification-item-icon"><PackageCheck size={16} /></span>
                  <span><strong>{isArabic ? 'طلباتي' : 'My orders'}</strong><small>{orders.length ? (isArabic ? `${orders.length} طلبات مسجلة` : `${orders.length} orders found`) : (isArabic ? 'لا توجد طلبات مسجلة' : 'No orders yet')}</small></span>
                </button>
                {orders.slice(0, 3).map((order) => (
                  <button type="button" className="notification-item" key={order.id} onClick={() => { navigateDashboard('orders'); setNotificationsOpen(false); }}>
                    <span className="notification-item-icon"><Bell size={15} /></span>
                    <span><strong>{order.order_number}</strong><small>{isArabic ? ({ pending: 'بانتظار التأكيد', confirmed: 'تم التأكيد', processing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' }[order.status] || order.status) : order.status}</small></span>
                  </button>
                ))}
                {cartCount > 0 && (
                  <button type="button" className="notification-item" onClick={() => { onOpenCart(); setNotificationsOpen(false); }}>
                    <span className="notification-item-icon"><ShoppingBag size={15} /></span>
                    <span><strong>{isArabic ? 'السلة' : 'Cart'}</strong><small>{isArabic ? `${cartCount} عناصر بانتظارك` : `${cartCount} items waiting`}</small></span>
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-content">
          {activeNav === 'orders' && (
            <section className="dashboard-page-panel">
              <div className="dashboard-page-heading">
                <div><span>{isArabic ? 'متابعة مشترياتك' : 'Track your purchases'}</span><h1>{labels.orders}</h1></div>
                <span className="dashboard-status-pill">{ordersLoading ? (isArabic ? 'جارٍ التحديث...' : 'Loading...') : isArabic ? `${activeOrderCount} طلبات نشطة` : `${activeOrderCount} active orders`}</span>
              </div>
              <div className="dashboard-order-list">
                {ordersLoading && <p className="dashboard-order-empty">{isArabic ? 'جارٍ تحميل الطلبات...' : 'Loading orders...'}</p>}
                {ordersError && <p className="dashboard-order-empty dashboard-order-error">{ordersError}</p>}
                {!ordersLoading && !ordersError && orders.length === 0 && <p className="dashboard-order-empty">{isArabic ? 'لا توجد طلبات بعد. ستجد طلباتك هنا بعد إتمام الشراء.' : 'No orders yet. Your purchases will appear here.'}</p>}
                {!ordersLoading && orders.map((order) => {
                  const tone = order.status === 'delivered' ? 'green' : order.status === 'cancelled' ? 'red' : 'purple';
                  const statusLabel = isArabic
                    ? ({ pending: 'بانتظار التأكيد', confirmed: 'تم التأكيد', processing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' }[order.status] || order.status)
                    : order.status.charAt(0).toUpperCase() + order.status.slice(1);
                  const productName = order.items[0]?.product_name || order.order_number;
                  return (
                  <article className="dashboard-order-card" key={order.id}>
                    <span className={`dashboard-order-icon ${tone}`}><PackageCheck size={20} /></span>
                    <div><strong>{productName}{order.items.length > 1 ? ` + ${order.items.length - 1}` : ''}</strong><small>{order.order_number} · {new Date(order.created_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}</small></div>
                    <span className={`dashboard-order-status ${tone}`}>{statusLabel}</span>
                    <button type="button" onClick={async () => {
                      const reason = window.prompt(isArabic ? 'سبب طلب الإرجاع:' : 'Return reason:');
                      if (!reason) return;
                      try {
                        const csrfResponse = await fetch('/api/auth/csrf/');
                        const csrf = await csrfResponse.json() as { csrfToken: string };
                        const response = await fetch('/api/orders/returns/', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf.csrfToken },
                          body: JSON.stringify({ order: order.id, reason, refund_amount: order.total }),
                        });
                        if (!response.ok) throw new Error(isArabic ? 'تعذر إرسال طلب الإرجاع.' : 'Unable to submit return request.');
                        window.alert(isArabic ? 'تم إرسال طلب الإرجاع.' : 'Return request submitted.');
                      } catch (error) {
                        window.alert(error instanceof Error ? error.message : (isArabic ? 'تعذر إرسال طلب الإرجاع.' : 'Unable to submit return request.'));
                      }
                    }} aria-label={isArabic ? 'طلب إرجاع' : 'Request return'}><ChevronRight size={16} /></button>
                  </article>
                  );
                })}
              </div>
            </section>
          )}
          {activeNav === 'profile' && (
            <section className="dashboard-page-panel">
              <div className="dashboard-page-heading">
                <div><span>{isArabic ? 'إعداداتك وبياناتك' : 'Your details and preferences'}</span><h1>{labels.profile}</h1></div>
                <button type="button" className="account-edit-button" onClick={() => setProfileEditing((current) => !current)}>
                  {profileEditing ? (isArabic ? 'إلغاء' : 'Cancel') : (isArabic ? 'تعديل البيانات' : 'Edit details')}
                </button>
                <button type="button" className="account-edit-button" onClick={async () => {
                  try {
                    const csrfResponse = await fetch('/api/auth/csrf/');
                    const csrf = await csrfResponse.json() as { csrfToken: string };
                    await fetch('/api/auth/verify-email/request/', { method: 'POST', headers: { 'X-CSRFToken': csrf.csrfToken } });
                    window.alert(isArabic ? 'تم إرسال رابط التحقق إن كانت خدمة البريد مهيأة.' : 'Verification instructions sent if email delivery is configured.');
                  } catch {
                    window.alert(isArabic ? 'تعذر إرسال بريد التحقق.' : 'Unable to send verification email.');
                  }
                }}>{isArabic ? 'تأكيد البريد' : 'Verify email'}</button>
                <button type="button" className="account-edit-button" onClick={async () => {
                  const email = window.prompt(isArabic ? 'أدخل بريدك لإرسال رابط إعادة التعيين' : 'Enter your email to receive reset instructions', user.email);
                  if (!email) return;
                  try {
                    const csrfResponse = await fetch('/api/auth/csrf/');
                    const csrf = await csrfResponse.json() as { csrfToken: string };
                    await fetch('/api/auth/password-reset/request/', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf.csrfToken },
                      body: JSON.stringify({ email }),
                    });
                    window.alert(isArabic ? 'إذا كان الحساب موجوداً ستصلك التعليمات.' : 'If the account exists, reset instructions were sent.');
                  } catch {
                    window.alert(isArabic ? 'تعذر إرسال تعليمات إعادة التعيين.' : 'Unable to send reset instructions.');
                  }
                }}>{isArabic ? 'إعادة كلمة المرور' : 'Reset password'}</button>
              </div>
              {profileError && <p className="account-settings-error" role="alert">{profileError}</p>}
              <div className="account-settings-layout">
                <article className="account-profile-summary">
                  <span className="profile-avatar large">{(user.first_name || user.email).slice(0, 1).toUpperCase()}</span>
                  <div><span>{isArabic ? 'حساب SPECOR' : 'SPECOR account'}</span><strong>{[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email}</strong><small>{user.email}</small></div>
                  <span className="account-member-pill"><ShieldCheck size={13} />{isArabic ? 'عضو موثق' : 'Verified member'}</span>
                </article>
                {profileEditing ? (
                  <form className="account-details-form" onSubmit={(event) => void saveProfile(event)}>
                    <label>{isArabic ? 'الاسم الأول' : 'First name'}<input value={profileFirstName} onChange={(event) => setProfileFirstName(event.target.value)} /></label>
                    <label>{isArabic ? 'اسم العائلة' : 'Last name'}<input value={profileLastName} onChange={(event) => setProfileLastName(event.target.value)} /></label>
                    <label>{isArabic ? 'رقم الجوال' : 'Phone number'}<input value={profilePhone} onChange={(event) => setProfilePhone(event.target.value)} autoComplete="tel" /></label>
                    <label>{isArabic ? 'البريد الإلكتروني' : 'Email'}<input value={user.email} readOnly /></label>
                    <button type="submit" className="button button-lime" disabled={profileSaving}>{profileSaving ? (isArabic ? 'جارٍ الحفظ...' : 'Saving...') : (isArabic ? 'حفظ التغييرات' : 'Save changes')}</button>
                  </form>
                ) : (
                  <div className="account-details-grid">
                    <article><UserRound size={18} /><div><span>{isArabic ? 'الاسم الكامل' : 'Full name'}</span><strong>{[user.first_name, user.last_name].filter(Boolean).join(' ') || (isArabic ? 'غير محدد' : 'Not set')}</strong></div></article>
                    <article><ShieldCheck size={18} /><div><span>{isArabic ? 'رقم الجوال' : 'Phone number'}</span><strong>{user.phone || (isArabic ? 'غير محدد' : 'Not set')}</strong></div></article>
                  </div>
                )}
              </div>
              <div className="account-address-section">
                <div className="account-address-heading">
                  <div><span>{isArabic ? 'التوصيل والشحن' : 'Delivery and shipping'}</span><h2>{isArabic ? 'عناويني' : 'My addresses'}</h2></div>
                  <button type="button" onClick={() => setAddressEditorOpen((current) => !current)}>
                    {addressEditorOpen ? (isArabic ? 'إغلاق' : 'Close') : (isArabic ? 'إضافة عنوان' : 'Add address')}
                  </button>
                </div>
                {addressEditorOpen && (
                  <form className="account-address-form" onSubmit={(event) => void saveAddress(event)}>
                    <label>{isArabic ? 'اسم العنوان' : 'Address label'}<input name="label" required placeholder={isArabic ? 'المنزل / العمل' : 'Home / Work'} /></label>
                    <label>{isArabic ? 'اسم المستلم' : 'Recipient name'}<input name="recipient_name" required /></label>
                    <label>{isArabic ? 'رقم الجوال' : 'Phone'}<input name="phone" required /></label>
                    <label>{isArabic ? 'الدولة' : 'Country'}<input name="country" required defaultValue={isArabic ? 'اليمن' : 'Yemen'} /></label>
                    <label>{isArabic ? 'المدينة' : 'City'}<input name="city" required /></label>
                    <label>{isArabic ? 'المنطقة' : 'Area'}<input name="area" /></label>
                    <label className="address-wide">{isArabic ? 'عنوان الشارع' : 'Street address'}<input name="street_address" required /></label>
                    <label className="address-wide">{isArabic ? 'تفاصيل المبنى' : 'Building details'}<input name="building_details" /></label>
                    <label className="address-default"><input type="checkbox" name="is_default" />{isArabic ? 'اجعله عنواناً افتراضياً' : 'Set as default address'}</label>
                    <button type="submit" className="button button-lime" disabled={profileSaving}>{isArabic ? 'حفظ العنوان' : 'Save address'}</button>
                  </form>
                )}
                <div className="account-address-list">
                  {addresses.length ? addresses.map((address) => (
                    <article className="account-address-card" key={address.id}>
                      <span className="address-card-icon"><Truck size={18} /></span>
                      <div><span>{address.label}{address.is_default ? ` · ${isArabic ? 'افتراضي' : 'Default'}` : ''}</span><strong>{address.recipient_name}</strong><small>{address.street_address} · {address.city}</small></div>
                      <button type="button" aria-label={isArabic ? 'حذف العنوان' : 'Delete address'} onClick={async () => {
                        const csrfResponse = await fetch('/api/auth/csrf/');
                        const csrf = await csrfResponse.json() as { csrfToken: string };
                        const response = await fetch(`/api/auth/addresses/${address.id}/`, { method: 'DELETE', headers: { 'X-CSRFToken': csrf.csrfToken } });
                        if (response.ok) setAddresses((current) => current.filter((item) => item.id !== address.id));
                      }}><X size={15} /></button>
                    </article>
                  )) : <p className="account-address-empty">{isArabic ? 'لا توجد عناوين محفوظة بعد.' : 'No saved addresses yet.'}</p>}
                </div>
              </div>
            </section>
          )}
          {activeNav === 'compare' && (
            <section className="dashboard-page-panel">
              <div className="dashboard-page-heading">
                <div><span>{isArabic ? 'شاهد الفرق بوضوح' : 'See the difference clearly'}</span><h1>{labels.compare}</h1></div>
                {comparedIds.length > 0 && <button type="button" className="account-edit-button" onClick={onOpenCompare}>{isArabic ? 'فتح المقارنة الكاملة' : 'Open full comparison'}</button>}
              </div>
              <div className="dashboard-compare-picker">
                <div><span>{isArabic ? 'اختر منتجين للمقارنة' : 'Choose two products'}</span><strong>{comparedIds.length}/2</strong></div>
                <div className="dashboard-compare-options">
                  {products.slice(0, 32).map((product) => (
                    <button type="button" key={product.id} className={comparedIds.includes(product.id) ? 'selected' : ''} onClick={() => onToggleCompare(product.id)} aria-pressed={comparedIds.includes(product.id)}>
                      <img src={product.image} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                      <span><strong>{isArabic ? product.nameAr : product.name}</strong><small>{formatPrice(product.price, language)} {isArabic ? 'ر.س' : 'SAR'}</small></span>
                      {comparedIds.includes(product.id) ? <Check size={14} /> : <Plus size={14} />}
                    </button>
                  ))}
                </div>
              </div>
              {comparedIds.length ? (
                <div className="dashboard-compare-grid">
                  {comparedIds.map((id) => products.find((product) => product.id === id)).filter((product): product is Product => Boolean(product)).map((product) => (
                    <article key={product.id} className="dashboard-compare-card">
                      <button type="button" className="dashboard-compare-remove" onClick={() => onToggleCompare(product.id)} aria-label={isArabic ? 'إزالة المنتج' : 'Remove product'}><X size={14} /></button>
                      <img src={product.image} alt={isArabic ? product.nameAr : product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                      <h3>{isArabic ? product.nameAr : product.name}</h3>
                      <strong>{formatPrice(product.price, language)} {isArabic ? 'ر.س' : 'SAR'}</strong>
                      <dl>
                        <div><dt>{isArabic ? 'الفئة' : 'Category'}</dt><dd>{isArabic ? product.detailAr : product.detail}</dd></div>
                        <div><dt>{isArabic ? 'التقييم' : 'Rating'}</dt><dd>{product.rating} / 5</dd></div>
                        {Object.entries(product.specifications || {}).slice(0, 4).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}
                      </dl>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="compare-empty-state"><SlidersHorizontal size={24} /><h2>{isArabic ? 'اختر منتجين للمقارنة' : 'Choose two products to compare'}</h2><p>{isArabic ? 'اضغط زر المقارنة في أي بطاقة منتج، ثم افتح المقارنة الكاملة.' : 'Use the compare button on any product card, then open the full comparison.'}</p></div>
              )}
            </section>
          )}
          {activeNav !== 'orders' && activeNav !== 'profile' && activeNav !== 'compare' && (
          <>
          <section className="dashboard-hero">
            <div className="dashboard-hero-copy" key={`ad-copy-${dashboardAdIndex}`}>
              <span className="dashboard-hero-kicker"><Sparkles size={14} />{dashboardAd.kicker}</span>
              <h1 dangerouslySetInnerHTML={{ __html: dashboardAd.title }} />
              <p>{dashboardAd.text}</p>
              <button type="button" onClick={() => onOpenCategory(dashboardAd.category)}>
                {isArabic ? 'تسوّق العرض' : 'Shop this offer'}<ArrowRight size={16} />
              </button>
            </div>
            <img key={`ad-image-${dashboardAdIndex}`} src={dashboardAd.image} alt={dashboardAd.kicker} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(dashboardAd.kicker); }} />
            <div className="dashboard-hero-glow" />
            <div className="dashboard-hero-pagination">
              {dashboardAds.map((_, index) => <i key={index} className={index === dashboardAdIndex ? 'active' : ''} />)}
            </div>
          </section>

          <section className="dashboard-categories" id="dashboard-categories">
            <div className="dashboard-section-heading"><h2>{labels.categoriesTitle}</h2><button type="button" onClick={() => { setCategory('all'); setSearch(''); }}>{labels.viewAll}<ChevronRight size={15} /></button></div>
            <div className="dashboard-category-grid">
              {categories.map(({ id, title, icon: Icon, image }) => (
                <button key={id} type="button" className="dashboard-category-card" onClick={() => onOpenCategory(id)}>
                  <span className="dashboard-category-image"><img src={image} alt="" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(title); }} /><Icon size={17} /></span>
                  <span>{title}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="dashboard-deals" id="dashboard-deals">
            <div className="dashboard-section-heading">
              <h2><span className="deal-flame">✦</span>{activeNav === 'deals' ? labels.dealsTitle : labels.dealsTitle}</h2>
              <button type="button" onClick={() => setCategory('all')}>{labels.viewAll}<ChevronRight size={15} /></button>
            </div>
            <div className="dashboard-product-grid">
              {visibleProducts.length ? visibleProducts.map((product) => (
                <article className="dashboard-product-card" key={product.id}>
                  <div className="dashboard-product-image">
                    <span className="dashboard-discount">-{product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 10}%</span>
                    <button type="button" className="dashboard-product-favorite" aria-label={isArabic ? 'أضف إلى المفضلة' : 'Add to favourites'}><Heart size={16} /></button>
                    <img src={product.image} alt={isArabic ? product.nameAr : product.name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                  </div>
                  <div className="dashboard-product-info">
                    <div className="dashboard-product-rating"><Star size={13} fill="currentColor" /> {product.rating} <span>({product.reviews})</span></div>
                    <h3>{isArabic ? product.nameAr : product.name}</h3>
                    <div className="dashboard-product-bottom">
                      <strong>{formatPrice(product.price, language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong>
                      <button type="button" onClick={() => onAddToCart(product)} aria-label={labels.add}><ShoppingBag size={16} /></button>
                    </div>
                  </div>
                </article>
              )) : <p className="dashboard-no-results">{isArabic ? 'لا توجد منتجات مطابقة.' : 'No matching products found.'}</p>}
            </div>
          </section>
          <footer className="dashboard-footer"><span>{labels.recent}</span><button type="button" onClick={onBack}>{isArabic ? 'العودة للمتجر' : 'Explore the storefront'}</button></footer>
          </>
          )}
        </div>
      </section>

      <aside className="dashboard-assistant" dir={isArabic ? 'rtl' : 'ltr'}>
        <div className="dashboard-assistant-header">
          <span className="dashboard-assistant-avatar"><Sparkles size={19} /></span>
          <div><strong>{labels.assistant}</strong><small><i />{labels.online}</small></div>
          <button type="button" onClick={() => { setQuestion(''); setDashboardAnswer(''); }} aria-label={isArabic ? 'مسح المحادثة' : 'Clear chat'}><X size={17} /></button>
        </div>
        <div className="dashboard-assistant-body">
          <div className="dashboard-ai-message">{labels.welcome}</div>
          {question && <><div className="dashboard-user-message">{question}</div><div className="dashboard-ai-message dashboard-ai-reply"><Sparkles size={14} />{dashboardAnswer || (isArabic ? 'جارٍ البحث في الكتالوج...' : 'Searching the catalog...')}</div></>}
          <div className="dashboard-suggestions">
            {[labels.suggestionOne, labels.suggestionTwo, labels.suggestionThree].map((suggestion) => (
              <button type="button" key={suggestion} onClick={() => { setPrompt(suggestion); setQuestion(suggestion); setDashboardAnswer(''); }}>{suggestion}</button>
            ))}
          </div>
        </div>
        <form className="dashboard-assistant-compose" onSubmit={(event) => {
          event.preventDefault();
          if (!prompt.trim()) return;
          const query = prompt.trim();
          setQuestion(query);
          setPrompt('');
          setDashboardAnswer('');
          void fetch('/api/assistant/recommend/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query }),
          })
            .then(async (response) => {
              const data = await response.json() as { message?: string; recommendations?: Array<{ name_ar: string; name_en: string; price: string }> };
              if (!response.ok) throw new Error(data.message || 'Unable to get recommendations');
              const items = data.recommendations || [];
              setDashboardAnswer(items.length
                ? items.map((item) => `${isArabic ? item.name_ar : item.name_en} — ${formatPrice(Number(item.price), language)} SAR`).join(' · ')
                : (data.message || (isArabic ? 'لا توجد توصيات مطابقة.' : 'No matching recommendations.')));
            })
            .catch((error: unknown) => setDashboardAnswer(error instanceof Error ? error.message : 'Unable to load recommendations'));
        }}>
          <input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder={labels.placeholder} aria-label={labels.placeholder} />
          <button type="submit" disabled={!prompt.trim()} aria-label={isArabic ? 'إرسال' : 'Send'}><ArrowRight size={18} /></button>
        </form>
        <p className="dashboard-assistant-footnote"><Sparkles size={12} />{isArabic ? 'مساعدك الذكي لاختيار أفضل.' : 'Your smarter way to choose.'}</p>
      </aside>
    </main>
  );
}

function CategoryPageView({
  isArabic,
  theme,
  categoryId,
  products,
  storeCategories,
  cartCount,
  onBack,
  onOpenCategory,
  onToggleLanguage,
  onToggleTheme,
  onOpenCart,
  onAddToCart,
  onOpenProduct,
}: {
  isArabic: boolean;
  theme: Theme;
  categoryId: Exclude<CategoryId, 'all'>;
  products: Product[];
  storeCategories: StoreCategory[];
  cartCount: number;
  onBack: () => void;
  onOpenCategory: (category: Exclude<CategoryId, 'all'>) => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onAddToCart: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}) {
  const [query, setQuery] = useState('');
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const language: Language = isArabic ? 'ar' : 'en';
  const activeCategory = storeCategories.find((item) => item.slug === categoryId);
  const Icon = activeCategory ? iconForCategory(activeCategory.slug) : Grid2X2;
  useEffect(() => {
    let active = true;
    fetch(`/api/catalog/products/?category=${encodeURIComponent(categoryId)}&page_size=100`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Category catalog failed (${response.status})`);
        return response.json() as Promise<{ results?: Array<Record<string, unknown>> }>;
      })
      .then((payload) => {
        if (!active || !Array.isArray(payload.results)) return;
        const mapped = payload.results.flatMap((item): Product[] => {
          const variants = item.variants as Array<Record<string, unknown>> | undefined;
          const variant = variants?.find((entry) => entry.is_active !== false) || variants?.[0];
          if (!variant || typeof item.id !== 'number' || typeof item.name_en !== 'string') return [];
          const category = item.category as Record<string, unknown> | undefined;
          const imageList = item.images as Array<Record<string, unknown>> | undefined;
          const primaryImage = imageList?.find((entry) => entry.is_primary) || imageList?.[0];
          return [{
            id: item.id,
            variantId: typeof variant.id === 'number' ? variant.id : undefined,
            slug: typeof item.slug === 'string' ? item.slug : undefined,
            name: item.name_en,
            nameAr: typeof item.name_ar === 'string' ? item.name_ar : item.name_en,
            detail: typeof variant.variant_name === 'string' ? variant.variant_name : '',
            detailAr: typeof item.description_ar === 'string' ? item.description_ar : '',
            category: typeof category?.slug === 'string' ? category.slug : categoryId,
            price: Number(variant.price),
            oldPrice: variant.compare_at_price ? Number(variant.compare_at_price) : undefined,
            rating: typeof item.rating === 'number' ? item.rating.toFixed(1) : '—',
            reviews: typeof item.reviews_count === 'number' ? item.reviews_count : 0,
            badge: variant.compare_at_price ? 'offer' : undefined,
            image: typeof primaryImage?.image_url === 'string' ? primaryImage.image_url : '',
            images: (imageList || []).map((entry) => typeof entry.image_url === 'string' ? entry.image_url : '').filter(Boolean),
            description: typeof item.description_en === 'string' ? item.description_en : '',
            descriptionAr: typeof item.description_ar === 'string' ? item.description_ar : '',
            specifications: typeof item.specifications === 'object' && item.specifications ? item.specifications as Record<string, unknown> : {},
            variants: (variants || []).flatMap((entry): Array<{ id: number; name: string; price: number; oldPrice?: number; stock: number }> =>
              typeof entry.id === 'number' ? [{
                id: entry.id,
                name: typeof entry.variant_name === 'string' ? entry.variant_name : '',
                price: Number(entry.price),
                oldPrice: entry.compare_at_price ? Number(entry.compare_at_price) : undefined,
                stock: typeof entry.available_quantity === 'number' ? entry.available_quantity : 0,
              }] : []
            ),
            tone: 'product-tone-lilac',
          }];
        });
        if (active) setCategoryProducts(mapped);
      })
      .catch((error: unknown) => console.error('Unable to load category products.', error));
    return () => { active = false; };
  }, [categoryId]);
  const sourceProducts = categoryProducts.length ? categoryProducts : products;
  const filteredProducts = activeCategory ? sourceProducts.filter((product) => {
    const text = `${product.name} ${product.nameAr} ${product.detail} ${product.detailAr}`.toLocaleLowerCase();
    return product.category === categoryId && (!query.trim() || text.includes(query.trim().toLocaleLowerCase()));
  }) : [];

  return (
    <main className="category-page" dir={isArabic ? 'rtl' : 'ltr'} lang={language}>
      <header className="category-page-header">
        <button type="button" className="category-page-brand" onClick={onBack} aria-label={isArabic ? 'العودة للمتجر' : 'Back to store'}>
          <span className="brand-mark"><span /></span><span className="brand-word">SPECOR<span className="brand-period">.</span></span>
        </button>
        <div className="category-page-actions">
          <ThemeToggle isArabic={isArabic} theme={theme} onToggle={onToggleTheme} />
          <button type="button" className="language-toggle" onClick={onToggleLanguage}>{isArabic ? 'English' : 'العربية'}</button>
          <button type="button" className="bag-button icon-button" onClick={onOpenCart} aria-label={isArabic ? 'السلة' : 'Cart'}>
            <ShoppingBag size={19} /><span className="bag-label">{isArabic ? 'السلة' : 'Cart'}</span>
            {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </button>
        </div>
      </header>
      <section className="category-page-content">
        <button type="button" className="category-page-back" onClick={onBack}>
          {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          {isArabic ? 'العودة إلى المتجر' : 'Back to store'}
        </button>
        <div className="category-page-hero">
          <span className="category-page-hero-icon"><Icon size={28} /></span>
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" />{isArabic ? 'تسوّق حسب الفئة' : 'SHOP BY CATEGORY'}</p>
            <h1>{activeCategory ? (isArabic ? activeCategory.name_ar : activeCategory.name_en) : (isArabic ? 'الفئة غير موجودة' : 'Category not found')}</h1>
              <p>{activeCategory ? (isArabic ? activeCategory.description_ar : activeCategory.description_en) : (isArabic ? 'هذه الفئة غير متاحة حالياً.' : 'This category is not available.')}</p>
          </div>
        </div>
        <nav className="category-page-tabs" aria-label={isArabic ? 'الفئات' : 'Categories'}>
          {storeCategories.map((item) => (
            <button type="button" key={item.id} className={item.slug === categoryId ? 'active' : ''} onClick={() => onOpenCategory(item.slug)}>
              {isArabic ? item.name_ar : item.name_en}
            </button>
          ))}
        </nav>
        <div className="category-page-toolbar">
          <div><h2>{activeCategory ? (isArabic ? `منتجات ${activeCategory.name_ar}` : `${activeCategory.name_en} products`) : (isArabic ? 'المنتجات' : 'Products')}</h2><span>{filteredProducts.length} {isArabic ? 'منتجات' : 'products'}</span></div>
          <label className="category-page-search">
            <Search size={16} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isArabic ? 'ابحث داخل الفئة...' : 'Search this category...'} />
          </label>
        </div>
        {filteredProducts.length ? (
          <div className="product-grid category-page-products">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className={`product-image ${product.tone}`}>
                  <button type="button" className="category-product-image-button" onClick={() => onOpenProduct(product)} aria-label={isArabic ? `عرض ${product.nameAr}` : `View ${product.name}`}>
                    <img src={product.image} alt={isArabic ? product.nameAr : product.name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                  </button>
                </div>
                <div className="product-info">
                  <div className="product-rating"><Star size={14} fill="currentColor" /><b>{product.rating}</b><span>({product.reviews})</span></div>
                  <h3>{isArabic ? product.nameAr : product.name}</h3>
                  <p className="product-detail">{isArabic ? product.detailAr : product.detail}</p>
                  <div className="category-product-price">
                    <strong>{formatPrice(product.price, language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong>
                    {product.oldPrice && <del>{formatPrice(product.oldPrice, language)}</del>}
                  </div>
                  <button type="button" className="button button-ink category-page-add" onClick={() => onAddToCart(product)}>
                    <ShoppingBag size={16} />{isArabic ? 'أضف للسلة' : 'Add to cart'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="category-page-empty">{isArabic ? 'لا توجد منتجات في هذه الفئة تطابق بحثك.' : 'No products in this category match your search.'}</p>
        )}
      </section>
    </main>
  );
}

function ProductDetailView({
  isArabic,
  theme,
  product,
  cartCount,
  onBack,
  onAddToCart,
  onOpenCart,
  onToggleLanguage,
  onToggleTheme,
}: {
  isArabic: boolean;
  theme: Theme;
  product: Product;
  cartCount: number;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  onOpenCart: () => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}) {
  const language: Language = isArabic ? 'ar' : 'en';
  const images = (product.images?.length ? product.images : [product.image]).filter(
    (image, index, all) => Boolean(image) && all.indexOf(image) === index,
  ).slice(0, 8);
  const [activeImage, setActiveImage] = useState(images[0] || product.image);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState(product.variantId || product.variants?.[0]?.id);
  const [approvedReviews, setApprovedReviews] = useState<Array<Record<string, unknown>>>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const specifications = product.specifications || {};

  useEffect(() => {
    setActiveImage(images[0] || product.image);
  }, [product.id]);

  useEffect(() => {
    if (!product.slug) return;
    let active = true;
    fetch(`/api/reviews/?product=${encodeURIComponent(product.slug)}`)
      .then(async (response) => response.ok ? response.json() : [])
      .then((data) => {
        if (active) setApprovedReviews(Array.isArray(data) ? data : data.results || []);
      })
      .catch(() => { if (active) setApprovedReviews([]); });
    return () => { active = false; };
  }, [product.slug]);

  return (
    <main className="product-detail-page" dir={isArabic ? 'rtl' : 'ltr'} lang={language}>
      <header className="product-detail-header">
        <button type="button" className="product-detail-brand" onClick={onBack}>
          <span className="brand-mark"><span /></span><span className="brand-word">SPECOR<span className="brand-period">.</span></span>
        </button>
        <div className="product-detail-actions">
          <ThemeToggle isArabic={isArabic} theme={theme} onToggle={onToggleTheme} />
          <button type="button" className="language-toggle" onClick={onToggleLanguage}>{isArabic ? 'English' : 'العربية'}</button>
          <button type="button" className="bag-button icon-button" onClick={onOpenCart} aria-label={isArabic ? 'السلة' : 'Cart'}>
            <ShoppingBag size={19} /><span className="bag-label">{isArabic ? 'السلة' : 'Cart'}</span>
            {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </button>
        </div>
      </header>
      <section className="product-detail-content">
        <button type="button" className="product-detail-back" onClick={onBack}>
          {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          {isArabic ? 'العودة إلى المتجر' : 'Back to store'}
        </button>
        <div className="product-detail-layout">
          <div className="product-detail-gallery">
            <div className="product-detail-main-image">
              {activeImage ? <img src={activeImage} alt={isArabic ? product.nameAr : product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} /> : <span>{isArabic ? 'لا توجد صورة' : 'No image'}</span>}
            </div>
            {images.length > 1 && (
              <div className="product-detail-thumbs" aria-label={isArabic ? 'صور المنتج' : 'Product images'}>
                {images.map((image, index) => (
                  <button type="button" key={`${image}-${index}`} className={activeImage === image ? 'active' : ''} onClick={() => setActiveImage(image)}>
                    <img src={image} alt={`${isArabic ? 'صورة المنتج' : 'Product image'} ${index + 1}`} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <article className="product-detail-info">
            <span className="product-detail-kicker"><span className="eyebrow-dot" />{isArabic ? 'اختيار SPECOR' : 'A SPECOR pick'}</span>
            <h1>{isArabic ? product.nameAr : product.name}</h1>
            <p className="product-detail-summary">{isArabic ? (product.descriptionAr || product.detailAr || product.detail) : (product.description || product.detail)}</p>
            <div className="product-detail-rating"><Star size={16} fill="currentColor" /><strong>{product.rating}</strong><span>({formatPrice(product.reviews, language)} {isArabic ? 'تقييم' : 'reviews'})</span></div>
            <div className="product-detail-price">
              <strong>{formatPrice(product.price, language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong>
              {product.oldPrice && <del>{formatPrice(product.oldPrice, language)} {isArabic ? 'ر.س' : 'SAR'}</del>}
            </div>
            {Object.keys(specifications).length > 0 && (
              <dl className="product-detail-specifications">
                {Object.entries(specifications).slice(0, 8).map(([key, value]) => (
                  <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>
                ))}
              </dl>
            )}
            {product.variants && product.variants.length > 1 && (
              <label className="product-variant-picker">
                {isArabic ? 'اختر المتغير' : 'Choose variant'}
                <select value={selectedVariantId} onChange={(event) => setSelectedVariantId(Number(event.target.value))}>
                  {product.variants.map((variant) => (
                    <option key={variant.id} value={variant.id} disabled={variant.stock <= 0}>
                      {variant.name} — {formatPrice(variant.price, language)} {isArabic ? 'ر.س' : 'SAR'}{variant.stock <= 0 ? (isArabic ? ' — نفد' : ' — out') : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="product-detail-purchase">
              <div className="product-quantity" aria-label={isArabic ? 'الكمية' : 'Quantity'}>
                <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label={isArabic ? 'تقليل الكمية' : 'Decrease quantity'}>−</button>
                <span>{quantity}</span>
                <button type="button" onClick={() => setQuantity((current) => current + 1)} aria-label={isArabic ? 'زيادة الكمية' : 'Increase quantity'}>+</button>
              </div>
              <button type="button" className="button product-detail-add" onClick={() => {
                const selected = { ...product, variantId: selectedVariantId };
                for (let index = 0; index < quantity; index += 1) onAddToCart(selected);
              }}><ShoppingBag size={18} />{isArabic ? 'أضف للسلة' : 'Add to cart'}</button>
            </div>
            <div className="product-detail-trust">
              <span><Truck size={16} />{isArabic ? 'توصيل موثوق' : 'Reliable delivery'}</span>
              <span><ShieldCheck size={16} />{isArabic ? 'منتج أصلي' : 'Original product'}</span>
            </div>
            <section className="product-reviews">
              <h2>{isArabic ? 'تقييمات العملاء' : 'Customer reviews'}</h2>
              {approvedReviews.length ? approvedReviews.map((review) => (
                <article key={String(review.id)}>
                  <strong>{'★'.repeat(Number(review.rating))}{'☆'.repeat(5 - Number(review.rating))}</strong>
                  <p>{String(review.comment || review.title || '')}</p>
                  <small>{String(review.user_name || '')}</small>
                </article>
              )) : <p>{isArabic ? 'لا توجد تقييمات معتمدة بعد.' : 'No approved reviews yet.'}</p>}
              <form onSubmit={(event) => {
                event.preventDefault();
                void (async () => {
                  try {
                    const csrfResponse = await fetch('/api/auth/csrf/');
                    const csrf = await csrfResponse.json() as { csrfToken: string };
                    const response = await fetch('/api/reviews/', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf.csrfToken },
                      body: JSON.stringify({ product: product.id, rating: reviewRating, comment: reviewComment }),
                    });
                    if (!response.ok) throw new Error(isArabic ? 'يجب شراء المنتج وتسليمه لتتمكن من التقييم.' : 'A delivered purchase is required to review.');
                    setReviewComment('');
                    window.alert(isArabic ? 'أُرسل تقييمك للمراجعة.' : 'Your review was submitted for moderation.');
                  } catch (error) {
                    window.alert(error instanceof Error ? error.message : (isArabic ? 'تعذر إرسال التقييم.' : 'Unable to submit review.'));
                  }
                })();
              }}>
                <label>{isArabic ? 'التقييم' : 'Rating'}<select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))}><option value={5}>5</option><option value={4}>4</option><option value={3}>3</option><option value={2}>2</option><option value={1}>1</option></select></label>
                <label>{isArabic ? 'تعليقك' : 'Your comment'}<textarea value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} required /></label>
                <button type="submit">{isArabic ? 'إرسال التقييم' : 'Submit review'}</button>
              </form>
            </section>
          </article>
        </div>
      </section>
    </main>
  );
}

function ComparisonView({
  isArabic,
  theme,
  products,
  comparedIds,
  onRemove,
  onClear,
  onToggle,
  onBack,
  onOpenProduct,
  onToggleTheme,
}: {
  isArabic: boolean;
  theme: Theme;
  products: Product[];
  comparedIds: number[];
  onRemove: (id: number) => void;
  onClear: () => void;
  onToggle: (id: number) => void;
  onBack: () => void;
  onOpenProduct: (product: Product) => void;
  onToggleTheme: () => void;
}) {
  const language: Language = isArabic ? 'ar' : 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const comparedProducts = comparedIds
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product));
  const specKeys = Array.from(new Set(
    comparedProducts.flatMap((product) => Object.keys(product.specifications || {})),
  ));
  const categories = Array.from(new Set(products.map((product) => product.category)));
  const availableProducts = products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    const text = `${product.name} ${product.nameAr} ${product.detail} ${product.detailAr}`.toLocaleLowerCase();
    return matchesCategory && (!query.trim() || text.includes(query.trim().toLocaleLowerCase()));
  }).slice(0, 32);

  return (
    <main className="comparison-page" dir={isArabic ? 'rtl' : 'ltr'} lang={language}>
      <header className="comparison-header">
        <button type="button" className="category-page-brand" onClick={onBack}>
          <span className="brand-mark"><span /></span><span className="brand-word">SPECOR<span className="brand-period">.</span></span>
        </button>
        <div className="comparison-header-actions">
          <ThemeToggle isArabic={isArabic} theme={theme} onToggle={onToggleTheme} />
          <button type="button" className="comparison-back" onClick={onBack}>{isArabic ? 'العودة للمتجر' : 'Back to store'}<ArrowLeft size={15} /></button>
        </div>
      </header>
      <section className="comparison-content">
        <div className="comparison-heading">
          <div><p className="eyebrow"><span className="eyebrow-dot" />{isArabic ? 'مقارنة حقيقية' : 'REAL COMPARISON'}</p><h1>{isArabic ? 'قارن المواصفات والأسعار' : 'Compare specs and prices'}</h1></div>
          {comparedProducts.length > 0 && <button type="button" onClick={onClear}>{isArabic ? 'مسح الاختيارات' : 'Clear selection'}</button>}
        </div>
        <section className="comparison-picker">
          <div className="comparison-picker-heading">
            <div><span>{isArabic ? 'اختر المنتجات' : 'Choose products'}</span><strong>{comparedIds.length}/2 {isArabic ? 'مختار' : 'selected'}</strong></div>
            <label className="comparison-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isArabic ? 'ابحث عن منتج...' : 'Search products...'} /></label>
            <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label={isArabic ? 'الفئة' : 'Category'}>
              <option value="all">{isArabic ? 'كل الفئات' : 'All categories'}</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="comparison-picker-grid">
            {availableProducts.map((product) => {
              const selected = comparedIds.includes(product.id);
              return (
                <button type="button" key={product.id} className={selected ? 'comparison-picker-card selected' : 'comparison-picker-card'} onClick={() => onToggle(product.id)} aria-pressed={selected}>
                  <span className="comparison-picker-check">{selected ? <Check size={13} /> : <Plus size={13} />}</span>
                  <img src={product.image} alt={isArabic ? product.nameAr : product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                  <span><strong>{isArabic ? product.nameAr : product.name}</strong><small>{formatPrice(product.price, language)} {isArabic ? 'ر.س' : 'SAR'}</small></span>
                </button>
              );
            })}
          </div>
        </section>
        {comparedProducts.length >= 2 ? (
          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>{isArabic ? 'المواصفة' : 'Specification'}</th>
                  {comparedProducts.map((product) => (
                    <th key={product.id}>
                      <button type="button" className="comparison-remove" onClick={() => onRemove(product.id)} aria-label={isArabic ? 'إزالة المنتج' : 'Remove product'}><X size={14} /></button>
                      <button type="button" className="comparison-product" onClick={() => onOpenProduct(product)}>
                        <img src={product.image} alt={isArabic ? product.nameAr : product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                        <strong>{isArabic ? product.nameAr : product.name}</strong>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr><th>{isArabic ? 'السعر' : 'Price'}</th>{comparedProducts.map((product) => <td key={product.id}><strong>{formatPrice(product.price, language)} {isArabic ? 'ر.س' : 'SAR'}</strong></td>)}</tr>
                <tr><th>{isArabic ? 'التقييم' : 'Rating'}</th>{comparedProducts.map((product) => <td key={product.id}><span className="comparison-rating"><Star size={14} fill="currentColor" /> {product.rating} / 5</span></td>)}</tr>
                <tr><th>{isArabic ? 'الفئة' : 'Category'}</th>{comparedProducts.map((product) => <td key={product.id}>{isArabic ? product.detailAr : product.detail}</td>)}</tr>
                {specKeys.map((key) => (
                  <tr key={key}><th>{key}</th>{comparedProducts.map((product) => <td key={product.id}>{String(product.specifications?.[key] ?? '—')}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="compare-empty-state"><SlidersHorizontal size={28} /><h2>{isArabic ? 'اختر منتجين على الأقل' : 'Select at least two products'}</h2><p>{isArabic ? 'عد إلى المتجر واضغط زر المقارنة في بطاقات المنتجات.' : 'Return to the store and use the compare button on product cards.'}</p><button type="button" className="button button-lime" onClick={onBack}>{isArabic ? 'استكشاف المنتجات' : 'Explore products'}</button></div>
        )}
      </section>
    </main>
  );
}

type AdminSummary = {
  products: number;
  active_products: number;
  categories: number;
  active_categories: number;
  orders: number;
  open_orders: number;
  available_stock: number;
  low_stock_variants: number;
  latest_orders: Array<{
    id: number;
    order_number: string;
    status: string;
    total: string;
    currency: string;
    created_at: string;
  }>;
  order_status_counts: Array<{ status: string; total: number }>;
};

function AdminDashboardView({
  isArabic,
  theme,
  onBack,
  onLogout,
  onToggleTheme,
}: {
  isArabic: boolean;
  theme: Theme;
  onBack: () => void;
  onLogout: () => void;
  onToggleTheme: () => void;
}) {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [error, setError] = useState('');
  const language: Language = isArabic ? 'ar' : 'en';
  useEffect(() => {
    let active = true;
    fetch('/api/admin/summary/')
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 403
          ? (isArabic ? 'حسابك لا يملك صلاحية إدارة المتجر.' : 'Your account does not have store-admin access.')
          : (isArabic ? 'تعذر تحميل بيانات لوحة الإدارة.' : 'Unable to load admin dashboard data.'));
        return response.json() as Promise<AdminSummary>;
      })
      .then((data) => { if (active) setSummary(data); })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : (isArabic ? 'تعذر تحميل بيانات لوحة الإدارة.' : 'Unable to load admin dashboard data.'));
      });
    return () => { active = false; };
  }, [isArabic]);
  const cards = [
    { title: isArabic ? 'المنتجات النشطة' : 'Active products', value: summary?.active_products ?? '—', note: isArabic ? `${summary?.products ?? '—'} إجمالي المنتجات` : `${summary?.products ?? '—'} total products`, icon: PackageCheck, tone: 'violet' },
    { title: isArabic ? 'الفئات النشطة' : 'Active categories', value: summary?.active_categories ?? '—', note: isArabic ? `${summary?.categories ?? '—'} إجمالي الفئات` : `${summary?.categories ?? '—'} total categories`, icon: Grid2X2, tone: 'blue' },
    { title: isArabic ? 'الطلبات المفتوحة' : 'Open orders', value: summary?.open_orders ?? '—', note: isArabic ? `${summary?.orders ?? '—'} إجمالي الطلبات` : `${summary?.orders ?? '—'} total orders`, icon: ShoppingBag, tone: 'orange' },
    { title: isArabic ? 'المخزون المتاح' : 'Available stock', value: summary?.available_stock ?? '—', note: isArabic ? `${summary?.low_stock_variants ?? '—'} أصناف منخفضة المخزون` : `${summary?.low_stock_variants ?? '—'} low-stock variants`, icon: Zap, tone: 'green' },
  ];
  const links = [
    { title: isArabic ? 'إدارة المنتجات' : 'Manage products', description: isArabic ? 'إضافة المنتجات وتحديث الأسعار والصور والحالة.' : 'Create products and update prices, images, and status.', href: '/admin/catalog/product/', icon: PackageCheck },
    { title: isArabic ? 'إدارة الفئات' : 'Manage categories', description: isArabic ? 'تنظيم الفئات ووصفها وترتيب ظهورها.' : 'Organize categories, descriptions, and display order.', href: '/admin/catalog/category/', icon: Grid2X2 },
    { title: isArabic ? 'المخزون والنسخ' : 'Inventory and variants', description: isArabic ? 'تعديل الأسعار والكميات ومراجعة سجل حركات المخزون.' : 'Update prices and stock, and review inventory movements.', href: '/admin/catalog/productvariant/', icon: SlidersHorizontal },
    { title: isArabic ? 'إدارة الطلبات' : 'Manage orders', description: isArabic ? 'متابعة الحالات وتفاصيل الطلبات وتحديثها.' : 'Review order details and update fulfillment status.', href: '/admin/orders/order/', icon: PackageCheck },
    { title: isArabic ? 'سجل المخزون' : 'Inventory movement log', description: isArabic ? 'سجل تدقيق للزيادة والنقصان والإرجاع.' : 'Audit trail for stock adjustments, sales, and returns.', href: '/admin/inventory/inventorymovement/', icon: ShieldCheck },
    { title: isArabic ? 'العلامات التجارية' : 'Manage brands', description: isArabic ? 'تعديل العلامات المرتبطة بالمنتجات.' : 'Manage brands associated with catalog products.', href: '/admin/catalog/brand/', icon: BadgeCheck },
  ];

  return (
    <main className="admin-dashboard" dir={isArabic ? 'rtl' : 'ltr'} lang={language}>
      <header className="admin-topbar">
        <button type="button" className="category-page-brand" onClick={onBack}>
          <span className="brand-mark"><span /></span><span className="brand-word">SPECOR<span className="brand-period">.</span></span>
        </button>
        <div className="admin-top-actions">
          <ThemeToggle isArabic={isArabic} theme={theme} onToggle={onToggleTheme} />
          <button type="button" onClick={onBack}>{isArabic ? 'العودة للمتجر' : 'Back to store'}</button>
          <button type="button" className="admin-signout" onClick={onLogout}><LogOut size={15} />{isArabic ? 'تسجيل الخروج' : 'Sign out'}</button>
        </div>
      </header>
      <section className="admin-content">
        <div className="admin-heading">
          <div><p className="eyebrow"><span className="eyebrow-dot" />{isArabic ? 'مساحة الإدارة' : 'CONTROL CENTER'}</p><h1>{isArabic ? 'إدارة المتجر' : 'Store administration'}</h1><p>{isArabic ? 'نظرة موحّدة على المنتجات والفئات والمخزون والطلبات.' : 'A single view of products, categories, inventory, and orders.'}</p></div>
          <div className="admin-heading-actions">
            <a className="admin-add-product" href="/admin/catalog/product/add/">
              <PackageCheck size={16} />{isArabic ? 'إضافة منتج' : 'Add product'}
            </a>
            <span className="admin-role"><ShieldCheck size={16} />{isArabic ? 'وصول المشرف' : 'Staff access'}</span>
          </div>
        </div>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <div className="admin-stats-grid">
          {cards.map(({ title, value, note, icon: Icon, tone }) => (
            <article className="admin-stat-card" key={title}>
              <span className={`admin-stat-icon ${tone}`}><Icon size={19} /></span>
              <div><span>{title}</span><strong>{value}</strong><small>{note}</small></div>
            </article>
          ))}
        </div>
        <div className="admin-sections-heading"><h2>{isArabic ? 'إدارة أقسام المتجر' : 'Manage store operations'}</h2><span>{isArabic ? 'تُفتح أدوات الإدارة الآمنة' : 'Opens secure management tools'}</span></div>
        <div className="admin-links-grid">
          {links.map(({ title, description, href, icon: Icon }) => (
            <a className="admin-link-card" key={href} href={href} target="_blank" rel="noreferrer">
              <span className="admin-link-icon"><Icon size={19} /></span>
              <span className="admin-link-copy"><strong>{title}</strong><small>{description}</small></span>
              {isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </a>
          ))}
        </div>
        <section className="admin-orders-panel">
          <div className="admin-sections-heading"><h2>{isArabic ? 'أحدث الطلبات' : 'Latest orders'}</h2><a href="/admin/orders/order/" target="_blank" rel="noreferrer">{isArabic ? 'عرض الكل' : 'View all'}<ArrowRight size={14} /></a></div>
          {summary?.latest_orders.length ? (
            <div className="admin-order-table-wrap"><table className="admin-order-table"><thead><tr><th>{isArabic ? 'رقم الطلب' : 'Order'}</th><th>{isArabic ? 'الحالة' : 'Status'}</th><th>{isArabic ? 'الإجمالي' : 'Total'}</th><th>{isArabic ? 'التاريخ' : 'Date'}</th></tr></thead><tbody>
              {summary.latest_orders.map((order) => <tr key={order.id}><td>{order.order_number}</td><td><span className={`admin-order-status status-${order.status}`}>{isArabic ? ({ pending: 'قيد الانتظار', confirmed: 'مؤكد', processing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' }[order.status] || order.status) : order.status}</span></td><td>{formatPrice(Number(order.total), language)} {isArabic ? 'ر.س' : order.currency}</td><td>{new Date(order.created_at).toLocaleDateString(isArabic ? 'ar-SA' : 'en-US')}</td></tr>)}
            </tbody></table></div>
          ) : <p className="admin-empty">{error || (isArabic ? 'لا توجد طلبات لعرضها بعد.' : 'No orders to show yet.')}</p>}
        </section>
      </section>
    </main>
  );
}

export default function App() {
  const products = useCatalog();
  const storeCategories = useCategories();
  const [language, setLanguage] = useState<Language>('ar');
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = window.localStorage.getItem('specor-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [view, setView] = useState<'store' | 'dashboard' | 'admin'>(() => (
    window.location.pathname === '/store-admin'
      ? 'admin'
      : window.location.pathname === '/dashboard' || window.location.pathname.startsWith('/dashboard/')
        ? 'dashboard'
        : 'store'
  ));
  const [categoryPage, setCategoryPage] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/category\/([a-z0-9][a-z0-9-]*)\/?$/);
    return match?.[1] || null;
  });
  const [productSlug, setProductSlug] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/product\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  });
  const [directProduct, setDirectProduct] = useState<Product | null>(null);
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>('featured');
  const [cartCount, setCartCount] = useState(0);
  const [apiUser, setApiUser] = useState<ApiUser | null>(null);
  const [accountChecked, setAccountChecked] = useState(false);
  const [apiCart, setApiCart] = useState<ApiCart | null>(null);
  const [csrfToken, setCsrfToken] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMfaCode, setAuthMfaCode] = useState('');
  const [authFirstName, setAuthFirstName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [pendingAddProduct, setPendingAddProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProductImage, setSelectedProductImage] = useState('');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [compared, setCompared] = useState<number[]>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('specor-compared') || '[]');
      return Array.isArray(saved) ? saved.filter((id) => typeof id === 'number').slice(0, 2) : [];
    } catch {
      return [];
    }
  });
  const [comparePage, setComparePage] = useState<boolean>(() => window.location.pathname === '/compare');
  const [toast, setToast] = useState('');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [assistantAsked, setAssistantAsked] = useState(false);
  const [assistantAnswer, setAssistantAnswer] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [cmsBanners, setCmsBanners] = useState<Array<Record<string, unknown>>>([]);
  const [contentPageSlug, setContentPageSlug] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/page\/([a-z0-9][a-z0-9-]*)\/?$/);
    return match?.[1] || null;
  });
  const [contentPage, setContentPage] = useState<Record<string, unknown> | null>(null);
  const isArabic = language === 'ar';
  const t = copy[language];
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');
  const announcements = isArabic
    ? [
        'توصيل مجاني للطلبات فوق 500 ر.س · تسوّق بثقة مع SPECOR',
        'وصلت تشكيلة جديدة · اكتشف أحدث التقنية',
        'عروض هذا الأسبوع · خصومات تصل إلى 20٪',
        'دفع آمن عند الاستلام · سهولة وراحة',
        'اختيارات مختارة بعناية · جودة تليق بك',
      ]
    : [
        'Free delivery on orders over SAR 500 · Shop with confidence at SPECOR',
        'New arrivals are here · Explore the latest technology',
        'This week’s offers · Save up to 20%',
        'Secure cash on delivery · Easy and convenient',
        'Handpicked choices · Quality that fits you',
      ];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('specor-theme', theme);
    } catch {
      // Keep the in-memory choice when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    fetch('/api/cms/banners/')
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load store banners');
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        const rows = Array.isArray(data) ? data : (data.results || []);
        setCmsBanners(rows.filter((row: Record<string, unknown>) => row.is_active));
      })
      .catch(() => { if (active) setCmsBanners([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIndex((current) => (current + 1) % 5);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/csrf/')
      .then(async (response) => {
        if (!response.ok) throw new Error(`CSRF bootstrap failed (${response.status}).`);
        return response.json() as Promise<{ csrfToken: string }>;
      })
      .then((data) => { if (active) setCsrfToken(data.csrfToken); })
      .catch((error: unknown) => console.error('Unable to initialize the SPECOR API session.', error));
    fetch('/api/auth/me/')
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<ApiUser>;
      })
      .then(async (user) => {
        if (!active || !user) return;
        setApiUser(user);
        const response = await fetch('/api/cart/');
        if (response.ok) {
          const cart = await response.json() as ApiCart;
          if (active) {
            setApiCart(cart);
            setCartCount(cart.item_count);
          }
        }
      })
      .catch((error: unknown) => console.error('Unable to restore the SPECOR account session.', error))
      .finally(() => { if (active) setAccountChecked(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const syncCategoryFromPath = () => {
      const match = window.location.pathname.match(/^\/category\/([a-z0-9][a-z0-9-]*)\/?$/);
      setCategoryPage(match?.[1] || null);
      const productMatch = window.location.pathname.match(/^\/product\/([^/]+)\/?$/);
      setProductSlug(productMatch ? decodeURIComponent(productMatch[1]) : null);
      const pageMatch = window.location.pathname.match(/^\/page\/([a-z0-9][a-z0-9-]*)\/?$/);
      setContentPageSlug(pageMatch?.[1] || null);
      if (window.location.pathname === '/dashboard' || window.location.pathname.startsWith('/dashboard/')) {
        setView('dashboard');
        setCategoryPage(null);
        setProductSlug(null);
        setComparePage(false);
      } else if (window.location.pathname === '/store-admin') {
        setView('admin');
        setComparePage(false);
      } else if (window.location.pathname === '/compare') {
        setComparePage(true);
        setView('store');
        setCategoryPage(null);
        setProductSlug(null);
      } else if (!match && !productMatch) {
        setView('store');
        setComparePage(false);
      }
    };
    window.addEventListener('popstate', syncCategoryFromPath);
    return () => window.removeEventListener('popstate', syncCategoryFromPath);
  }, []);

  useEffect(() => {
    if (!productSlug) {
      setDirectProduct(null);
      return;
    }
    let active = true;
    fetch(`/api/catalog/products/${encodeURIComponent(productSlug)}/`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Product request failed (${response.status})`);
        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((item) => {
        if (!active) return;
        const variants = item.variants as Array<Record<string, unknown>> | undefined;
        const variant = variants?.find((entry) => entry.is_active !== false) || variants?.[0];
        if (!variant) return;
        const category = item.category as Record<string, unknown> | undefined;
        const imageList = item.images as Array<Record<string, unknown>> | undefined;
        const image = imageList?.find((entry) => entry.is_primary) || imageList?.[0];
        setDirectProduct({
          id: typeof item.id === 'number' ? item.id : 0,
          variantId: typeof variant.id === 'number' ? variant.id : undefined,
          slug: typeof item.slug === 'string' ? item.slug : productSlug,
          name: typeof item.name_en === 'string' ? item.name_en : productSlug,
          nameAr: typeof item.name_ar === 'string' ? item.name_ar : productSlug,
          detail: typeof variant.variant_name === 'string' ? variant.variant_name : '',
          detailAr: typeof item.description_ar === 'string' ? item.description_ar : '',
          category: typeof category?.slug === 'string' ? category.slug : 'all',
          price: Number(variant.price),
          oldPrice: variant.compare_at_price ? Number(variant.compare_at_price) : undefined,
          rating: typeof item.rating === 'number' ? item.rating.toFixed(1) : '—',
          reviews: typeof item.reviews_count === 'number' ? item.reviews_count : 0,
          badge: variant.compare_at_price ? 'offer' : undefined,
          image: typeof image?.image_url === 'string' ? image.image_url : '',
          images: (imageList || []).map((entry) => typeof entry.image_url === 'string' ? entry.image_url : '').filter(Boolean),
          description: typeof item.description_en === 'string' ? item.description_en : '',
          descriptionAr: typeof item.description_ar === 'string' ? item.description_ar : '',
          specifications: typeof item.specifications === 'object' && item.specifications ? item.specifications as Record<string, unknown> : {},
          variants: (variants || []).flatMap((entry): Array<{ id: number; name: string; price: number; oldPrice?: number; stock: number }> =>
            typeof entry.id === 'number' ? [{
              id: entry.id,
              name: typeof entry.variant_name === 'string' ? entry.variant_name : '',
              price: Number(entry.price),
              oldPrice: entry.compare_at_price ? Number(entry.compare_at_price) : undefined,
              stock: typeof entry.available_quantity === 'number' ? entry.available_quantity : 0,
            }] : []
          ),
          tone: 'product-tone-lilac',
        });
      })
      .catch((error: unknown) => console.error('Unable to load direct product detail.', error));
    return () => { active = false; };
  }, [productSlug]);

  const openProduct = (product: Product) => {
    if (product.slug) {
      window.history.pushState({ product: product.slug }, '', `/product/${encodeURIComponent(product.slug)}`);
      setProductSlug(product.slug);
      setCategoryPage(null);
      setComparePage(false);
      setView('store');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openComparison = () => {
    window.history.pushState({ compare: true }, '', '/compare');
    setComparePage(true);
    setProductSlug(null);
    setCategoryPage(null);
  };

  const closeProduct = () => {
    if (window.location.pathname.startsWith('/product/')) {
      window.history.back();
    } else {
      setSelectedProduct(null);
      setSelectedProductImage('');
    }
  };

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category;
      const matchesSearch =
        !query ||
        `${product.name} ${product.nameAr} ${product.detail} ${product.detailAr}`
          .toLocaleLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
    return [...filtered].sort((left, right) => {
      if (sortBy === 'price-low') return left.price - right.price;
      if (sortBy === 'price-high') return right.price - left.price;
      if (sortBy === 'rating') return Number(right.rating || 0) - Number(left.rating || 0);
      return left.id - right.id;
    });
  }, [category, products, search, sortBy]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const toggleCompare = (id: number) => {
    setCompared((current) => {
      let next: number[];
      if (current.includes(id)) next = current.filter((item) => item !== id);
      else if (current.length >= 2) {
        notify(t.maxCompare);
        return current;
      } else next = [...current, id];
      window.localStorage.setItem('specor-compared', JSON.stringify(next));
      return next;
    });
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  const refreshCsrfToken = async () => {
    const response = await fetch('/api/auth/csrf/');
    if (!response.ok) throw new Error(isArabic ? 'تعذر تأمين الجلسة.' : 'Could not initialize a secure session.');
    const data = await response.json() as { csrfToken: string };
    setCsrfToken(data.csrfToken);
    return data.csrfToken;
  };

  const loadCart = async () => {
    const response = await fetch('/api/cart/');
    if (!response.ok) throw new Error(isArabic ? 'تعذر تحميل السلة.' : 'Unable to load your cart.');
    const cart = await response.json() as ApiCart;
    setApiCart(cart);
    setCartCount(cart.item_count);
    return cart;
  };

  const addProductToCart = async (product: Product, token: string) => {
    if (!product.variantId) {
      notify(isArabic ? 'المنتج غير متاح حالياً في قاعدة البيانات.' : 'This product is not available in the catalog API.');
      return;
    }
    const response = await fetch('/api/cart/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
      body: JSON.stringify({ variant_id: product.variantId, quantity: 1 }),
    });
    const data = await response.json() as ApiCart | { detail?: string };
    if (!response.ok) throw new Error('detail' in data ? data.detail || 'Unable to add this product.' : 'Unable to add this product.');
    setApiCart(data as ApiCart);
    setCartCount((data as ApiCart).item_count);
    notify(isArabic ? 'أُضيف المنتج إلى سلتك.' : 'Added to your cart.');
  };

  const submitAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      const token = csrfToken || await refreshCsrfToken();
      const response = await fetch(`/api/auth/${authMode === 'login' ? 'login' : 'register'}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
          mfa_code: authMfaCode,
          ...(authMode === 'register' ? { first_name: authFirstName } : {}),
        }),
      });
      const result = await response.json() as ApiUser | { detail?: string | string[]; email?: string[]; password?: string[]; mfa_required?: string };
      if (!response.ok) {
        const detailValue = 'detail' in result ? result.detail : undefined;
        const mfaRequired = 'mfa_required' in result ? result.mfa_required : undefined;
        const detailMessage = Array.isArray(detailValue) ? detailValue[0] : detailValue;
        const message = mfaRequired
          ? mfaRequired
          : detailMessage
          ? detailMessage
          : 'email' in result && result.email?.[0]
            ? result.email[0]
            : 'password' in result && result.password?.[0]
              ? result.password[0]
              : (isArabic ? 'تحقق من بيانات الدخول وحاول مجدداً.' : 'Check your details and try again.');
        throw new Error(message);
      }
      const user = result as ApiUser;
      setApiUser(user);
      const freshToken = await refreshCsrfToken();
      setIsAuthOpen(false);
      setAuthPassword('');
      await loadCart();
      window.history.pushState({ dashboardNav: 'home' }, '', '/dashboard');
      setView('dashboard');
      if (pendingAddProduct) {
        await addProductToCart(pendingAddProduct, freshToken);
        setPendingAddProduct(null);
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : (isArabic ? 'تعذر إكمال العملية.' : 'The request could not be completed.'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAddToCart = async (product: Product) => {
    if (!apiUser) {
      setPendingAddProduct(product);
      setAuthMode('login');
      setIsAuthOpen(true);
      return;
    }
    try {
      const token = csrfToken || await refreshCsrfToken();
      await addProductToCart(product, token);
    } catch (error) {
      notify(error instanceof Error ? error.message : (isArabic ? 'تعذرت إضافة المنتج.' : 'Could not add the product.'));
    }
  };

  const updateCartItem = async (itemId: number, quantity: number) => {
    try {
      const token = csrfToken || await refreshCsrfToken();
      const response = await fetch(`/api/cart/items/${itemId}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
        body: JSON.stringify({ quantity }),
      });
      const result = await response.json() as ApiCart | { detail?: string; quantity?: string[] };
      if (!response.ok) {
        const message = 'quantity' in result ? result.quantity?.[0] : undefined;
        throw new Error(message || ('detail' in result ? result.detail : undefined) || 'Unable to update cart.');
      }
      setApiCart(result as ApiCart);
      setCartCount((result as ApiCart).item_count);
    } catch (error) {
      notify(error instanceof Error ? error.message : (isArabic ? 'تعذر تحديث السلة.' : 'Could not update your cart.'));
    }
  };

  const removeCartItem = async (itemId: number) => {
    try {
      const token = csrfToken || await refreshCsrfToken();
      const response = await fetch(`/api/cart/items/${itemId}/`, {
        method: 'DELETE',
        headers: { 'X-CSRFToken': token },
      });
      if (!response.ok) throw new Error(isArabic ? 'تعذر حذف المنتج.' : 'Could not remove the item.');
      await loadCart();
    } catch (error) {
      notify(error instanceof Error ? error.message : (isArabic ? 'تعذر حذف المنتج.' : 'Could not remove the item.'));
    }
  };

  const submitCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError('');
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const token = csrfToken || await refreshCsrfToken();
      const idempotencyKey = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const response = await fetch('/api/orders/checkout/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': token,
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({ ...values, payment_method: 'cash_on_delivery' }),
      });
      const result = await response.json() as { order_number?: string; detail?: string; cart?: string };
      if (!response.ok) throw new Error(result.detail || result.cart || (isArabic ? 'تعذر إتمام الطلب.' : 'Checkout failed.'));
      setIsCheckoutOpen(false);
      setIsCartOpen(false);
      setApiCart(null);
      setCartCount(0);
      notify(isArabic ? `تم تأكيد الطلب ${result.order_number}` : `Order ${result.order_number} confirmed`);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : (isArabic ? 'تعذر إتمام الطلب.' : 'Checkout failed.'));
    }
  };

  const handleLogout = async () => {
    try {
      const token = csrfToken || await refreshCsrfToken();
      const response = await fetch('/api/auth/logout/', {
        method: 'POST',
        headers: { 'X-CSRFToken': token },
      });
      if (!response.ok) throw new Error(isArabic ? 'تعذر تسجيل الخروج.' : 'Unable to sign out.');
      setApiUser(null);
      setApiCart(null);
      setCartCount(0);
      setView('store');
      setCategoryPage(null);
      if (window.location.pathname.startsWith('/dashboard')) {
        window.history.replaceState({}, '', '/');
      }
      if (window.location.pathname === '/store-admin') {
        window.history.replaceState({}, '', '/');
      }
      await refreshCsrfToken();
    } catch (error) {
      notify(error instanceof Error ? error.message : (isArabic ? 'تعذر تسجيل الخروج.' : 'Unable to sign out.'));
    }
  };

  const categories = [
    ...storeCategories.map((item, index) => ({
      id: item.slug,
      icon: iconForCategory(item.slug),
      title: isArabic ? item.name_ar : item.name_en,
      sub: isArabic ? item.description_ar : item.description_en,
      tone: ['category-card-blush', 'category-card-blue', 'category-card-peach', 'category-card-green'][index % 4],
    })),
  ];

  const openCategoryPage = (categoryId: string) => {
    setView('store');
    window.history.pushState({ categoryPage: true }, '', `/category/${encodeURIComponent(categoryId)}`);
    setCategoryPage(categoryId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const returnToStore = () => {
    if (window.location.pathname.startsWith('/category/')) {
      if (window.history.state?.categoryPage) {
        window.history.back();
      } else {
        window.history.replaceState({}, '', '/');
        setCategoryPage(null);
      }
      return;
    }
    setCategoryPage(null);
  };

  const openCartFromCategory = () => {
    void loadCart().then(() => { setCategoryPage(null); setIsCartOpen(true); }).catch((error: unknown) => {
      notify(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل السلة.' : 'Unable to load your cart.'));
    });
  };

  if (contentPageSlug) {
    return (
      <main className="cms-content-page" dir={isArabic ? 'rtl' : 'ltr'} lang={language}>
        <header className="cms-content-header"><button type="button" onClick={() => { window.history.replaceState({}, '', '/'); setContentPageSlug(null); setContentPage(null); }}><span className="brand-mark"><span /></span><span className="brand-word">SPECOR.</span></button></header>
        <section className="cms-content-body">
          {contentPage ? (
            <>
              <p className="eyebrow"><span className="eyebrow-dot" />SPECOR</p>
              <h1>{isArabic ? String(contentPage.title_ar) : String(contentPage.title_en)}</h1>
              <p>{isArabic ? String(contentPage.body_ar || '') : String(contentPage.body_en || '')}</p>
            </>
          ) : <p>{isArabic ? 'تعذر تحميل الصفحة.' : 'Unable to load this page.'}</p>}
        </section>
      </main>
    );
  }

  if (productSlug) {
    const detailProduct = directProduct || products.find((product) => product.slug === productSlug);
    if (detailProduct) {
      return (
        <ProductDetailView
          isArabic={isArabic}
          theme={theme}
          product={detailProduct}
          cartCount={cartCount}
          onBack={() => {
            if (window.history.state?.product) window.history.back();
            else {
              window.history.replaceState({}, '', '/');
              setProductSlug(null);
            }
          }}
          onAddToCart={(product) => {
            void handleAddToCart(product);
          }}
          onOpenCart={() => {
            void loadCart().then(() => {
              window.history.replaceState({}, '', '/');
              setProductSlug(null);
              setIsCartOpen(true);
            }).catch((error: unknown) => {
              notify(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل السلة.' : 'Unable to load your cart.'));
            });
          }}
          onToggleLanguage={() => setLanguage(isArabic ? 'en' : 'ar')}
          onToggleTheme={toggleTheme}
        />
      );
    }
  }

  if (comparePage) {
    return (
      <ComparisonView
        isArabic={isArabic}
        theme={theme}
        products={products}
        comparedIds={compared}
        onRemove={(id) => toggleCompare(id)}
        onClear={() => {
          setCompared([]);
          window.localStorage.setItem('specor-compared', '[]');
        }}
        onToggle={toggleCompare}
        onBack={() => {
          window.history.pushState({}, '', '/');
          setComparePage(false);
          setView('store');
        }}
        onOpenProduct={openProduct}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (view === 'admin') {
    if (!accountChecked) {
      return <main className="admin-access-denied"><p>{isArabic ? 'جارٍ التحقق من صلاحية الوصول...' : 'Verifying admin access...'}</p></main>;
    }
    if (apiUser?.is_staff) {
      return (
        <AdminPanel
          isArabic={isArabic}
          theme={theme}
          onBack={() => { window.history.replaceState({}, '', '/'); setView('store'); }}
          onLogout={() => void handleLogout()}
          onToggleTheme={toggleTheme}
        />
      );
    }
    return (
      <main className="admin-access-denied" dir={isArabic ? 'rtl' : 'ltr'}>
        <span className="admin-access-icon"><ShieldCheck size={27} /></span>
        <h1>{isArabic ? 'هذه الصفحة للمشرفين فقط' : 'Staff access only'}</h1>
        <p>{isArabic ? 'سجّل الدخول بحساب موظف مخوّل للوصول إلى إدارة المتجر.' : 'Sign in with an authorized staff account to access store administration.'}</p>
        <div>
          {!apiUser && <button type="button" className="button button-lime" onClick={() => { window.history.replaceState({}, '', '/'); setView('store'); setAuthMode('login'); setIsAuthOpen(true); }}>{isArabic ? 'تسجيل الدخول' : 'Sign in'}</button>}
          <button type="button" className="button button-ink" onClick={() => { window.history.replaceState({}, '', '/'); setView('store'); }}>{isArabic ? 'العودة للمتجر' : 'Back to store'}</button>
        </div>
      </main>
    );
  }

  if (categoryPage) {
    return (
      <CategoryPageView
        isArabic={isArabic}
        theme={theme}
        categoryId={categoryPage}
        products={products}
        storeCategories={storeCategories}
        cartCount={cartCount}
        onBack={returnToStore}
        onOpenCategory={openCategoryPage}
        onToggleLanguage={() => setLanguage(isArabic ? 'en' : 'ar')}
        onToggleTheme={toggleTheme}
        onOpenCart={openCartFromCategory}
        onAddToCart={(product) => void handleAddToCart(product)}
        onOpenProduct={openProduct}
      />
    );
  }

  if (view === 'dashboard' && apiUser) {
    return (
      <DashboardView
        isArabic={isArabic}
        theme={theme}
        user={apiUser}
        storeCategories={storeCategories}
        cartCount={cartCount}
        comparedIds={compared}
        onToggleCompare={toggleCompare}
        onOpenCompare={openComparison}
        onBack={() => {
          window.history.pushState({}, '', '/');
          setView('store');
        }}
        onLogout={() => void handleLogout()}
        onOpenCart={() => {
          void loadCart().then(() => { setView('store'); setIsCartOpen(true); }).catch((error: unknown) => {
            notify(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل السلة.' : 'Unable to load your cart.'));
          });
        }}
        onOpenAdmin={() => { window.history.pushState({}, '', '/store-admin'); setView('admin'); }}
        onOpenCategory={openCategoryPage}
        onAddToCart={(product) => void handleAddToCart(product)}
        onProfileUpdated={(updated) => setApiUser(updated)}
        onToggleLanguage={() => setLanguage(isArabic ? 'en' : 'ar')}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <main dir={isArabic ? 'rtl' : 'ltr'} lang={language} className="storefront">
      <div className="announcement">
        <span className="announcement-spark"><Zap size={13} fill="currentColor" /></span>
        <p key={announcementIndex} className="announcement-message">{announcements[announcementIndex]}</p>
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
            <button type="button" onClick={() => openCategoryPage('phones')}>{t.navPhones}</button>
            <button type="button" onClick={() => openCategoryPage('laptops')}>{t.navComputers}</button>
            <button type="button" onClick={() => openCategoryPage('audio')}>{t.navAudio}</button>
            <button type="button" onClick={() => openCategoryPage('wearables')}>{t.navWearables}</button>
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
              className="account-button icon-button"
              onClick={() => {
                if (apiUser) setView('dashboard');
                else { setAuthMode('login'); setIsAuthOpen(true); }
              }}
              aria-label={apiUser ? (isArabic ? 'لوحة المتجر' : 'Store dashboard') : (isArabic ? 'تسجيل الدخول' : 'Sign in')}
            >
              <UserRound size={19} />
            </button>
            <button
              type="button"
              className="language-toggle"
              onClick={() => setLanguage(isArabic ? 'en' : 'ar')}
              aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              <span className="language-globe">文</span>{t.language}
            </button>
            <ThemeToggle isArabic={isArabic} theme={theme} onToggle={toggleTheme} />
            <span className="header-divider" aria-hidden="true" />
            <button
              type="button"
              className="bag-button icon-button"
              onClick={async () => {
                if (!apiUser) { setAuthMode('login'); setIsAuthOpen(true); return; }
                try { await loadCart(); setIsCartOpen(true); }
                catch (error) { notify(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل السلة.' : 'Unable to load your cart.')); }
              }}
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
              <button type="button" className="button button-lime" onClick={openComparison}>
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
            <div className="hero-device hero-laptop"><img src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85" alt="" /></div>
            <div className="hero-device hero-headphones"><img src="https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=85" alt="" /></div>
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

      {cmsBanners.length > 0 && (
        <section className="cms-banner-strip" aria-label={isArabic ? 'إعلانات المتجر' : 'Store promotions'}>
          {cmsBanners.map((banner) => (
            <article className="cms-banner-card" key={String(banner.id)}>
              {(Boolean(banner.image_url) || Boolean(banner.image)) && <img src={String(banner.image_url || banner.image)} alt={isArabic ? String(banner.title_ar) : String(banner.title_en)} />}
              <div>
                <small>{isArabic ? 'عرض SPECOR' : 'SPECOR promotion'}</small>
                <h2>{isArabic ? String(banner.title_ar) : String(banner.title_en)}</h2>
                <p>{isArabic ? String(banner.description_ar || '') : String(banner.description_en || '')}</p>
                {Boolean(banner.button_url) && <a href={String(banner.button_url)}>{isArabic ? String(banner.button_label_ar || 'تسوق الآن') : String(banner.button_label_en || 'Shop now')}</a>}
              </div>
            </article>
          ))}
        </section>
      )}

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
              onClick={() => openCategoryPage(id)}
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
          <select className="product-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} aria-label={isArabic ? 'ترتيب المنتجات' : 'Sort products'}>
            <option value="featured">{isArabic ? 'الأفضل' : 'Featured'}</option>
            <option value="price-low">{isArabic ? 'السعر: الأقل' : 'Price: low to high'}</option>
            <option value="price-high">{isArabic ? 'السعر: الأعلى' : 'Price: high to low'}</option>
            <option value="rating">{isArabic ? 'الأعلى تقييماً' : 'Highest rated'}</option>
          </select>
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
                    <button
                      type="button"
                      className="product-image-link"
                      onClick={() => openProduct(product)}
                      aria-label={isArabic ? `عرض ${product.nameAr}` : `View ${product.name}`}
                    >
                      <img src={product.image} alt={isArabic ? product.nameAr : product.name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? product.nameAr : product.name); }} />
                    </button>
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
                    <button type="button" className="product-name-link" onClick={() => openProduct(product)}>
                      <h3>{isArabic ? product.nameAr : product.name}</h3>
                    </button>
                    <p className="product-detail">{isArabic ? product.detailAr : product.detail}</p>
                    <div className="product-purchase">
                      <div className="price-wrap">
                        <strong>{formatPrice(product.price, language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong>
                        {product.oldPrice && <del>{formatPrice(product.oldPrice, language)}</del>}
                      </div>
                      <button
                        type="button"
                        className="add-button"
                        onClick={() => void handleAddToCart(product)}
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
                <div className="assistant-response"><Sparkles size={14} /><p>{assistantAnswer || (isArabic ? 'جارٍ البحث في الكتالوج...' : 'Searching the catalog...')}</p></div>
              </>
            )}
          </div>
          <form
            className="assistant-input-wrap"
            onSubmit={(event) => {
              event.preventDefault();
              if (!assistantPrompt.trim()) return;
              setAssistantAsked(true);
              setAssistantAnswer('');
              void fetch('/api/assistant/recommend/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: assistantPrompt }),
              })
                .then(async (response) => {
                  const data = await response.json() as { message?: string; recommendations?: Array<{ name_ar: string; name_en: string; price: string }> };
                  if (!response.ok) throw new Error(data.message || 'Unable to get recommendations');
                  const recommendations = data.recommendations || [];
                  setAssistantAnswer(recommendations.length
                    ? `${data.message || ''} ${recommendations.map((item) => `${isArabic ? item.name_ar : item.name_en} — ${formatPrice(Number(item.price), language)} ${isArabic ? 'ر.س' : 'SAR'}`).join(' · ')}`
                    : (data.message || (isArabic ? 'لا توجد توصيات مطابقة.' : 'No matching recommendations.')));
                })
                .catch((error: unknown) => setAssistantAnswer(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل التوصيات.' : 'Unable to load recommendations.')));
            }}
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
            <div><h3>{t.footerHelp}</h3><button onClick={() => { window.history.pushState({}, '', '/page/contact'); setContentPageSlug('contact'); }}>{t.footerContact}</button><button onClick={() => { window.history.pushState({}, '', '/page/faq'); setContentPageSlug('faq'); }}>{t.footerFaq}</button><button onClick={() => { window.history.pushState({}, '', '/page/privacy'); setContentPageSlug('privacy'); }}>{t.footerPolicy}</button></div>
          </div>
          <div className="footer-newsletter">
            <span className="newsletter-icon"><Sparkles size={18} /></span>
            <h3>{isArabic ? 'اختيارات أذكى، إلى بريدك.' : 'Smarter picks, in your inbox.'}</h3>
            <p>{isArabic ? 'صفحات المتجر والتحديثات تُدار من لوحة الإدارة.' : 'Store pages and updates are managed from the admin panel.'}</p>
            <button type="button" onClick={() => notify(isArabic ? 'اشترك عبر قنوات المتجر الرسمية.' : 'Follow SPECOR through its official channels.')}>
              {isArabic ? 'متابعة التحديثات' : 'Follow updates'} {isArabic ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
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
          <button type="button" className="tray-compare" onClick={openComparison}>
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
            {apiCart?.items.length ? (
              <div className="drawer-cart-content">
                <div className="drawer-cart-items">
                  {apiCart.items.map((item) => (
                    <article className="drawer-cart-item" key={item.id}>
                      <img src={item.product.images[0]?.image_url} alt={isArabic ? item.product.name_ar : item.product.name_en} />
                      <div className="drawer-cart-item-copy">
                        <strong>{isArabic ? item.product.name_ar : item.product.name_en}</strong>
                        <small>{item.variant_name} · {formatPrice(Number(item.unit_price), language)} {isArabic ? 'ر.س' : 'SAR'}</small>
                        <div className="drawer-quantity">
                          <button type="button" onClick={() => item.quantity > 1 ? void updateCartItem(item.id, item.quantity - 1) : void removeCartItem(item.id)} aria-label={isArabic ? 'تقليل الكمية' : 'Decrease quantity'}>−</button>
                          <span>{formatPrice(item.quantity, language)}</span>
                          <button type="button" onClick={() => void updateCartItem(item.id, item.quantity + 1)} aria-label={isArabic ? 'زيادة الكمية' : 'Increase quantity'}>+</button>
                        </div>
                      </div>
                      <button type="button" className="drawer-remove-item" onClick={() => void removeCartItem(item.id)} aria-label={isArabic ? 'حذف المنتج' : 'Remove item'}><X size={16} /></button>
                    </article>
                  ))}
                </div>
                <div className="drawer-cart-summary">
                  <div><span>{isArabic ? 'المجموع الفرعي' : 'Subtotal'}</span><strong>{formatPrice(Number(apiCart.subtotal), language)} {isArabic ? 'ر.س' : 'SAR'}</strong></div>
                  <small>{isArabic ? 'التوصيل مجاني · الدفع عند الاستلام' : 'Free delivery · Cash on delivery'}</small>
                  <button type="button" className="button button-ink" onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}>{isArabic ? 'متابعة إتمام الطلب' : 'Continue to checkout'}<ArrowRight size={16} /></button>
                </div>
              </div>
            ) : (
              <div className="drawer-content">
                <div className="drawer-bag-icon"><ShoppingBag size={29} /></div>
                <h3>{isArabic ? 'سلتك جاهزة لاكتشافاتك.' : 'Your bag is ready for discovery.'}</h3>
                <p>{t.cartEmpty}</p>
                <button type="button" className="button button-ink" onClick={() => setIsCartOpen(false)}>{t.heroAction}<ArrowRight size={16} /></button>
              </div>
            )}
          </aside>
        </div>
      )}

      {isAuthOpen && (
        <div className="modal-backdrop" onClick={() => setIsAuthOpen(false)}>
          <section className="auth-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button type="button" className="modal-close icon-button" onClick={() => setIsAuthOpen(false)} aria-label={t.close}><X size={19} /></button>
            <span className="auth-modal-mark"><span className="brand-mark"><span /></span></span>
            <p className="eyebrow"><span className="eyebrow-dot" />SPECOR</p>
            <h2 id="auth-title">{authMode === 'login' ? (isArabic ? 'مرحباً بعودتك.' : 'Welcome back.') : (isArabic ? 'أنشئ حسابك.' : 'Create your account.')}</h2>
            <p className="auth-modal-subtitle">{isArabic ? 'سجّل الدخول لمتابعة سلتك وطلباتك.' : 'Sign in to keep track of your cart and orders.'}</p>
            <form className="auth-form" onSubmit={(event) => void submitAuth(event)}>
              {authMode === 'register' && (
                <label>{isArabic ? 'الاسم الأول' : 'First name'}<input value={authFirstName} onChange={(event) => setAuthFirstName(event.target.value)} autoComplete="given-name" required /></label>
              )}
              <label>{isArabic ? 'البريد الإلكتروني' : 'Email'}<input type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} autoComplete="email" required /></label>
              <label>{isArabic ? 'كلمة المرور' : 'Password'}<input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength={authMode === 'register' ? 10 : undefined} required /></label>
              {authMode === 'login' && <label>{isArabic ? 'رمز MFA للإدارة' : 'Admin MFA code'}<input value={authMfaCode} onChange={(event) => setAuthMfaCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" placeholder={isArabic ? 'اختياري إذا مفعّل' : 'Optional if enabled'} /></label>}
              {authError && <p className="auth-error" role="alert">{authError}</p>}
              <button type="submit" className="button button-lime" disabled={authBusy}>{authBusy ? (isArabic ? 'جارٍ التحقق...' : 'Please wait...') : authMode === 'login' ? (isArabic ? 'تسجيل الدخول' : 'Sign in') : (isArabic ? 'إنشاء الحساب' : 'Create account')}</button>
            </form>
            <button type="button" className="auth-mode-toggle" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}>
              {authMode === 'login' ? (isArabic ? 'جديد هنا؟ أنشئ حساباً' : 'New here? Create an account') : (isArabic ? 'لديك حساب؟ سجّل الدخول' : 'Already a member? Sign in')}
            </button>
          </section>
        </div>
      )}

      {selectedProduct && (
        <div className="modal-backdrop" onClick={closeProduct}>
          <section className="product-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <button type="button" className="modal-close icon-button" onClick={closeProduct} aria-label={t.close}><X size={19} /></button>
            <div className="product-gallery">
              <div className={`product-modal-image ${selectedProduct.tone}`}><img src={selectedProductImage || selectedProduct.image} alt={isArabic ? selectedProduct.nameAr : selectedProduct.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? selectedProduct.nameAr : selectedProduct.name); }} /></div>
              <div className="product-gallery-thumbs">
                {[...(selectedProduct.images?.length ? selectedProduct.images : [selectedProduct.image])].filter((image, index, all) => all.indexOf(image) === index).slice(0, 6).map((image, index) => (
                  <button type="button" key={`${image}-${index}`} className={(selectedProductImage || selectedProduct.image) === image ? 'active' : ''} onClick={() => setSelectedProductImage(image)}>
                    <img src={image} alt={`${isArabic ? 'صورة المنتج' : 'Product image'} ${index + 1}`} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackProductImage(isArabic ? selectedProduct.nameAr : selectedProduct.name); }} />
                  </button>
                ))}
              </div>
            </div>
            <div className="product-modal-copy">
              <span className="eyebrow"><span className="eyebrow-dot" />{isArabic ? 'اختيار SPECOR' : 'A SPECOR pick'}</span>
              <h2>{isArabic ? selectedProduct.nameAr : selectedProduct.name}</h2>
              <p>{isArabic ? (selectedProduct.descriptionAr || selectedProduct.detailAr || selectedProduct.detail) : (selectedProduct.description || selectedProduct.detail)}</p>
              <div className="product-modal-rating"><Star size={15} fill="currentColor" /><b>{selectedProduct.rating}</b><span>{formatPrice(selectedProduct.reviews, language)} {t.reviews}</span></div>
              {selectedProduct.specifications && Object.keys(selectedProduct.specifications).length > 0 && (
                <dl className="product-spec-list">
                  {Object.entries(selectedProduct.specifications).slice(0, 6).map(([key, value]) => (
                    <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>
                  ))}
                </dl>
              )}
              <strong className="product-modal-price">{formatPrice(selectedProduct.price, language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong>
              <div className="product-modal-actions">
                <button type="button" className="button button-lime" onClick={() => { void handleAddToCart(selectedProduct); closeProduct(); }}><ShoppingBag size={16} />{t.addToCart}</button>
                <button type="button" className="button product-modal-compare" onClick={() => { toggleCompare(selectedProduct.id); closeProduct(); }}><SlidersHorizontal size={16} />{t.compare}</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {isCheckoutOpen && (
        <div className="modal-backdrop" onClick={() => setIsCheckoutOpen(false)}>
          <section className="checkout-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <div className="checkout-heading">
              <div><span>{isArabic ? 'خطوة أخيرة بأمان' : 'One final secure step'}</span><h2>{isArabic ? 'إتمام الطلب' : 'Checkout'}</h2></div>
              <button type="button" className="icon-button" onClick={() => setIsCheckoutOpen(false)} aria-label={t.close}><X size={19} /></button>
            </div>
            <form className="checkout-grid" onSubmit={(event) => void submitCheckout(event)}>
              <div className="checkout-form">
                <label>{isArabic ? 'الاسم الكامل' : 'Full name'}<input name="shipping_name" autoComplete="name" required placeholder={isArabic ? 'اسم المستلم' : 'Recipient name'} /></label>
                <label>{isArabic ? 'رقم الجوال' : 'Phone number'}<input name="shipping_phone" autoComplete="tel" required placeholder="+967 7XX XXX XXX" /></label>
                <label>{isArabic ? 'الدولة' : 'Country'}<input name="shipping_country" required defaultValue={isArabic ? 'اليمن' : 'Yemen'} /></label>
                <label>{isArabic ? 'المدينة' : 'City'}<input name="shipping_city" autoComplete="address-level2" required /></label>
                <label>{isArabic ? 'الحي / المنطقة' : 'District / area'}<input name="shipping_area" autoComplete="address-level3" /></label>
                <label>{isArabic ? 'عنوان التوصيل' : 'Delivery address'}<input name="shipping_address" autoComplete="street-address" required placeholder={isArabic ? 'الشارع ورقم المبنى' : 'Street and building number'} /></label>
                <label>{isArabic ? 'ملاحظات التوصيل' : 'Delivery notes'}<input name="shipping_notes" /></label>
                <label>{isArabic ? 'كود الخصم' : 'Coupon code'}<input name="coupon_code" placeholder={isArabic ? 'اختياري' : 'Optional'} /></label>
                <label>{isArabic ? 'طريقة الدفع' : 'Payment method'}<select value="cash_on_delivery" disabled><option value="cash_on_delivery">{isArabic ? 'الدفع عند الاستلام' : 'Cash on delivery'}</option></select></label>
                {authError && <p className="auth-error" role="alert">{authError}</p>}
              </div>
              <aside className="checkout-summary">
                <h3>{isArabic ? 'ملخص الطلب' : 'Order summary'}</h3>
                {apiCart?.items.map((item) => (
                  <div key={item.id}><span>{isArabic ? item.product.name_ar : item.product.name_en} × {item.quantity}</span><strong>{formatPrice(Number(item.line_total), language)}</strong></div>
                ))}
                <div><span>{isArabic ? 'التوصيل' : 'Delivery'}</span><strong>{isArabic ? 'مجاني' : 'Free'}</strong></div>
                <div className="checkout-total"><span>{isArabic ? 'الإجمالي' : 'Total'}</span><strong>{formatPrice(Number(apiCart?.subtotal || 0), language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong></div>
                <button type="submit" className="button button-lime">{isArabic ? 'تأكيد الطلب' : 'Place order'}<ArrowLeft size={16} /></button>
              </aside>
            </form>
          </section>
        </div>
      )}

      {toast && <div className="toast-message" role="status"><Check size={16} />{toast}</div>}
    </main>
  );
}
