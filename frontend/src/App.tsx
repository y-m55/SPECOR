import { useEffect, useMemo, useState } from 'react';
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
  Heart,
  Headphones,
  Grid2X2,
  Laptop,
  LogOut,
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
  UserRound,
  Watch,
  X,
  Zap,
} from 'lucide-react';

type Language = 'ar' | 'en';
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
  tone: string;
};

type ApiUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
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
    default: return Grid2X2;
  }
}

const fallbackCategories: StoreCategory[] = [
  { id: 1, slug: 'phones', name_ar: 'الجوالات', name_en: 'Phones', description_ar: 'تواصل بلا حدود', description_en: 'Stay connected' },
  { id: 2, slug: 'laptops', name_ar: 'اللابتوبات', name_en: 'Laptops', description_ar: 'أنجز أكثر، أينما كنت', description_en: 'Make room for more' },
  { id: 3, slug: 'audio', name_ar: 'الصوتيات', name_en: 'Audio', description_ar: 'عِش كل نغمة', description_en: 'Feel every note' },
  { id: 4, slug: 'wearables', name_ar: 'الأجهزة الذكية', name_en: 'Wearables', description_ar: 'رفيق يومك', description_en: 'Your everyday companion' },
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

function DashboardView({
  isArabic,
  user,
  storeCategories,
  cartCount,
  onBack,
  onLogout,
  onOpenCart,
  onOpenAdmin,
  onOpenCategory,
  onAddToCart,
  onToggleLanguage,
}: {
  isArabic: boolean;
  user: ApiUser;
  storeCategories: StoreCategory[];
  cartCount: number;
  onBack: () => void;
  onLogout: () => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onOpenCategory: (category: Exclude<CategoryId, 'all'>) => void;
  onAddToCart: (product: Product) => void;
  onToggleLanguage: () => void;
}) {
  const products = useCatalog();
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [activeNav, setActiveNav] = useState('home');
  const [prompt, setPrompt] = useState('');
  const [question, setQuestion] = useState('');
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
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
  const sidebarItems = [
    { id: 'home', title: labels.home, icon: Laptop, action: () => { setActiveNav('home'); setCategory('all'); } },
    { id: 'categories', title: labels.categories, icon: Grid2X2, action: () => { setActiveNav('categories'); document.getElementById('dashboard-categories')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'deals', title: labels.deals, icon: Zap, action: () => { setActiveNav('deals'); document.getElementById('dashboard-deals')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'compare', title: labels.compare, icon: SlidersHorizontal, action: () => { setActiveNav('compare'); setCategory('all'); } },
    { id: 'orders', title: labels.orders, icon: PackageCheck, action: () => setActiveNav('orders') },
    { id: 'profile', title: labels.profile, icon: UserRound, action: () => setActiveNav('profile') },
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
            <button type="button" className="dashboard-language" onClick={onToggleLanguage}>{isArabic ? 'EN' : 'عربي'}</button>
            <button type="button" className="dashboard-icon-button notification-button" aria-label={isArabic ? 'الإشعارات' : 'Notifications'}>
              <Bell size={20} /><span className="notification-dot" />
            </button>
            <button type="button" className="dashboard-icon-button" onClick={onOpenCart} aria-label={labels.cart}>
              <ShoppingBag size={18} />{cartCount > 0 && <span className="dashboard-cart-count">{cartCount}</span>}
            </button>
            <button type="button" className="dashboard-profile" aria-label={labels.profile}>
              <span className="profile-avatar">S</span>
            </button>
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
                    <button type="button"><ChevronRight size={16} /></button>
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
              </div>
              <div className="dashboard-profile-grid">
                <article className="dashboard-profile-card"><span className="profile-avatar large">{(user.first_name || user.email).slice(0, 1).toUpperCase()}</span><div><strong>{user.first_name || user.email}</strong><small>{user.email}</small></div></article>
                <article className="dashboard-profile-card"><UserRound size={20} /><div><strong>{isArabic ? 'معلومات الحساب' : 'Account information'}</strong><small>{isArabic ? 'الاسم والعنوان والاتصال' : 'Name, address and contact details'}</small></div></article>
                <article className="dashboard-profile-card"><ShieldCheck size={20} /><div><strong>{isArabic ? 'الأمان والخصوصية' : 'Security and privacy'}</strong><small>{isArabic ? 'كلمة المرور والجلسات' : 'Password and sessions'}</small></div></article>
              </div>
            </section>
          )}
          {activeNav === 'compare' && (
            <section className="dashboard-page-panel">
              <div className="dashboard-page-heading">
                <div><span>{isArabic ? 'شاهد الفرق بوضوح' : 'See the difference clearly'}</span><h1>{labels.compare}</h1></div>
              </div>
              <div className="dashboard-compare-grid">
                {[products[0], products[4]].map((product) => (
                  <article key={product.id} className="dashboard-compare-card">
                    <img src={product.image} alt={isArabic ? product.nameAr : product.name} />
                    <h3>{isArabic ? product.nameAr : product.name}</h3>
                    <strong>{formatPrice(product.price, language)} {isArabic ? 'ر.س' : 'SAR'}</strong>
                    <dl><div><dt>{isArabic ? 'التخزين' : 'Storage'}</dt><dd>{isArabic ? '256 جيجابايت' : '256GB'}</dd></div><div><dt>{isArabic ? 'الكاميرا' : 'Camera'}</dt><dd>{isArabic ? 'احترافي' : 'Pro'}</dd></div><div><dt>{isArabic ? 'التقييم' : 'Rating'}</dt><dd>{product.rating} / 5</dd></div></dl>
                  </article>
                ))}
              </div>
            </section>
          )}
          {activeNav !== 'orders' && activeNav !== 'profile' && activeNav !== 'compare' && (
          <>
          <section className="dashboard-hero">
            <div className="dashboard-hero-copy">
              <span className="dashboard-hero-kicker"><Sparkles size={14} />{labels.greeting}</span>
              <h1 dangerouslySetInnerHTML={{ __html: labels.heroTitle }} />
              <p>{labels.heroText}</p>
              <button type="button" onClick={() => { setCategory('laptops'); document.getElementById('dashboard-deals')?.scrollIntoView({ behavior: 'smooth' }); }}>
                {labels.shop}<ArrowRight size={16} />
              </button>
            </div>
            <img src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=85" alt={isArabic ? 'لابتوب أنيق للعمل والإبداع' : 'A premium laptop for work and creativity'} />
            <div className="dashboard-hero-glow" />
            <div className="dashboard-hero-pagination"><i /><i /><i /></div>
          </section>

          <section className="dashboard-categories" id="dashboard-categories">
            <div className="dashboard-section-heading"><h2>{labels.categoriesTitle}</h2><button type="button" onClick={() => { setCategory('all'); setSearch(''); }}>{labels.viewAll}<ChevronRight size={15} /></button></div>
            <div className="dashboard-category-grid">
              {categories.map(({ id, title, icon: Icon, image }) => (
                <button key={id} type="button" className="dashboard-category-card" onClick={() => onOpenCategory(id)}>
                  <span className="dashboard-category-image"><img src={image} alt="" loading="lazy" /><Icon size={17} /></span>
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
                    <img src={product.image} alt={isArabic ? product.nameAr : product.name} loading="lazy" />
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
          <button type="button" onClick={() => setQuestion('')} aria-label={isArabic ? 'مسح المحادثة' : 'Clear chat'}><X size={17} /></button>
        </div>
        <div className="dashboard-assistant-body">
          <div className="dashboard-ai-message">{labels.welcome}</div>
          {question && <><div className="dashboard-user-message">{question}</div><div className="dashboard-ai-message dashboard-ai-reply"><Sparkles size={14} />{labels.answer}</div></>}
          <div className="dashboard-suggestions">
            {[labels.suggestionOne, labels.suggestionTwo, labels.suggestionThree].map((suggestion) => (
              <button type="button" key={suggestion} onClick={() => { setPrompt(suggestion); setQuestion(suggestion); }}>{suggestion}</button>
            ))}
          </div>
        </div>
        <form className="dashboard-assistant-compose" onSubmit={(event) => { event.preventDefault(); if (prompt.trim()) { setQuestion(prompt.trim()); setPrompt(''); } }}>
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
  categoryId,
  products,
  storeCategories,
  cartCount,
  onBack,
  onOpenCategory,
  onToggleLanguage,
  onOpenCart,
  onAddToCart,
}: {
  isArabic: boolean;
  categoryId: Exclude<CategoryId, 'all'>;
  products: Product[];
  storeCategories: StoreCategory[];
  cartCount: number;
  onBack: () => void;
  onOpenCategory: (category: Exclude<CategoryId, 'all'>) => void;
  onToggleLanguage: () => void;
  onOpenCart: () => void;
  onAddToCart: (product: Product) => void;
}) {
  const [query, setQuery] = useState('');
  const language: Language = isArabic ? 'ar' : 'en';
  const activeCategory = storeCategories.find((item) => item.slug === categoryId);
  const Icon = activeCategory ? iconForCategory(activeCategory.slug) : Grid2X2;
  const filteredProducts = activeCategory ? products.filter((product) => {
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
                  <img src={product.image} alt={isArabic ? product.nameAr : product.name} loading="lazy" />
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
  onBack,
  onLogout,
}: {
  isArabic: boolean;
  onBack: () => void;
  onLogout: () => void;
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
  const [view, setView] = useState<'store' | 'dashboard' | 'admin'>(() => (
    window.location.pathname === '/store-admin' ? 'admin' : 'store'
  ));
  const [categoryPage, setCategoryPage] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/category\/([a-z0-9][a-z0-9-]*)\/?$/);
    return match?.[1] || null;
  });
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [apiUser, setApiUser] = useState<ApiUser | null>(null);
  const [accountChecked, setAccountChecked] = useState(false);
  const [apiCart, setApiCart] = useState<ApiCart | null>(null);
  const [csrfToken, setCsrfToken] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFirstName, setAuthFirstName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [pendingAddProduct, setPendingAddProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [compared, setCompared] = useState<number[]>([]);
  const [toast, setToast] = useState('');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [assistantAsked, setAssistantAsked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isArabic = language === 'ar';
  const t = copy[language];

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
    };
    window.addEventListener('popstate', syncCategoryFromPath);
    return () => window.removeEventListener('popstate', syncCategoryFromPath);
  }, []);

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
  }, [category, products, search]);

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
          ...(authMode === 'register' ? { first_name: authFirstName } : {}),
        }),
      });
      const result = await response.json() as ApiUser | { detail?: string; email?: string[]; password?: string[] };
      if (!response.ok) {
        const message = 'detail' in result && result.detail
          ? result.detail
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
      const response = await fetch('/api/orders/checkout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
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

  if (view === 'admin') {
    if (!accountChecked) {
      return <main className="admin-access-denied"><p>{isArabic ? 'جارٍ التحقق من صلاحية الوصول...' : 'Verifying admin access...'}</p></main>;
    }
    if (apiUser?.is_staff) {
      return (
        <AdminDashboardView
          isArabic={isArabic}
          onBack={() => { window.history.replaceState({}, '', '/'); setView('store'); }}
          onLogout={() => void handleLogout()}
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
        categoryId={categoryPage}
        products={products}
        storeCategories={storeCategories}
        cartCount={cartCount}
        onBack={returnToStore}
        onOpenCategory={openCategoryPage}
        onToggleLanguage={() => setLanguage(isArabic ? 'en' : 'ar')}
        onOpenCart={openCartFromCategory}
        onAddToCart={(product) => void handleAddToCart(product)}
      />
    );
  }

  if (view === 'dashboard' && apiUser) {
    return (
      <DashboardView
        isArabic={isArabic}
        user={apiUser}
        storeCategories={storeCategories}
        cartCount={cartCount}
        onBack={() => setView('store')}
        onLogout={() => void handleLogout()}
        onOpenCart={() => {
          void loadCart().then(() => { setView('store'); setIsCartOpen(true); }).catch((error: unknown) => {
            notify(error instanceof Error ? error.message : (isArabic ? 'تعذر تحميل السلة.' : 'Unable to load your cart.'));
          });
        }}
        onOpenAdmin={() => { window.history.pushState({}, '', '/store-admin'); setView('admin'); }}
        onOpenCategory={openCategoryPage}
        onAddToCart={(product) => void handleAddToCart(product)}
        onToggleLanguage={() => setLanguage(isArabic ? 'en' : 'ar')}
      />
    );
  }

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
                      onClick={() => setSelectedProduct(product)}
                      aria-label={isArabic ? `عرض ${product.nameAr}` : `View ${product.name}`}
                    >
                      <img src={product.image} alt={isArabic ? product.nameAr : product.name} loading="lazy" />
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
                    <button type="button" className="product-name-link" onClick={() => setSelectedProduct(product)}>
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
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <section className="product-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <button type="button" className="modal-close icon-button" onClick={() => setSelectedProduct(null)} aria-label={t.close}><X size={19} /></button>
            <div className={`product-modal-image ${selectedProduct.tone}`}><img src={selectedProduct.image} alt={isArabic ? selectedProduct.nameAr : selectedProduct.name} /></div>
            <div className="product-modal-copy">
              <span className="eyebrow"><span className="eyebrow-dot" />{isArabic ? 'اختيار SPECOR' : 'A SPECOR pick'}</span>
              <h2>{isArabic ? selectedProduct.nameAr : selectedProduct.name}</h2>
              <p>{isArabic ? selectedProduct.detailAr : selectedProduct.detail}</p>
              <div className="product-modal-rating"><Star size={15} fill="currentColor" /><b>{selectedProduct.rating}</b><span>{formatPrice(selectedProduct.reviews, language)} {t.reviews}</span></div>
              <strong className="product-modal-price">{formatPrice(selectedProduct.price, language)} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong>
              <div className="product-modal-actions">
                <button type="button" className="button button-lime" onClick={() => { void handleAddToCart(selectedProduct); setSelectedProduct(null); }}><ShoppingBag size={16} />{t.addToCart}</button>
                <button type="button" className="button product-modal-compare" onClick={() => { toggleCompare(selectedProduct.id); setSelectedProduct(null); }}><SlidersHorizontal size={16} />{t.compare}</button>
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
