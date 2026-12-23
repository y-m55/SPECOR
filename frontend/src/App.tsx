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
  Gamepad2,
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
  Tablet,
  UserRound,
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
          if (categoryName !== 'phones' && categoryName !== 'laptops' && categoryName !== 'audio' && categoryName !== 'wearables') return [];
          const imageList = item.images as Array<Record<string, unknown>> | undefined;
          const image = imageList?.find((entry) => entry.is_primary) ?? imageList?.[0];
          return [{
            id: item.id,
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

function DashboardView({
  isArabic,
  onBack,
  onToggleLanguage,
}: {
  isArabic: boolean;
  onBack: () => void;
  onToggleLanguage: () => void;
}) {
  const products = useCatalog();
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [activeNav, setActiveNav] = useState('home');
  const [cartCount, setCartCount] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [question, setQuestion] = useState('');
  const language: Language = isArabic ? 'ar' : 'en';
  const labels = isArabic
    ? {
        home: 'الرئيسية', categories: 'الفئات', deals: 'العروض', compare: 'المقارنة',
        orders: 'طلباتي', profile: 'حسابي', logout: 'العودة للمتجر',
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
        orders: 'My Orders', profile: 'Profile', logout: 'Back to store',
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
  const visibleProducts = products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch = !query || `${product.name} ${product.nameAr}`.toLocaleLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
  const categories = [
    { id: 'laptops' as const, title: isArabic ? 'لابتوبات' : 'Laptops', icon: Laptop, image: products[1].image },
    { id: 'phones' as const, title: isArabic ? 'جوالات' : 'Smartphones', icon: Smartphone, image: products[0].image },
    { id: 'phones' as const, title: isArabic ? 'أجهزة لوحية' : 'Tablets', icon: Tablet, image: products[0].image },
    { id: 'audio' as const, title: isArabic ? 'إكسسوارات' : 'Accessories', icon: Headphones, image: products[2].image },
    { id: 'audio' as const, title: isArabic ? 'ألعاب' : 'Gaming', icon: Gamepad2, image: products[2].image },
    { id: 'wearables' as const, title: isArabic ? 'شبكات' : 'Wearables', icon: Watch, image: products[3].image },
  ];
  const sidebarItems = [
    { id: 'home', title: labels.home, icon: Laptop, action: () => { setActiveNav('home'); setCategory('all'); } },
    { id: 'categories', title: labels.categories, icon: Grid2X2, action: () => { setActiveNav('categories'); document.getElementById('dashboard-categories')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'deals', title: labels.deals, icon: Zap, action: () => { setActiveNav('deals'); document.getElementById('dashboard-deals')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'compare', title: labels.compare, icon: SlidersHorizontal, action: () => { setActiveNav('compare'); setCategory('all'); } },
    { id: 'orders', title: labels.orders, icon: PackageCheck, action: () => setActiveNav('orders') },
    { id: 'profile', title: labels.profile, icon: UserRound, action: () => setActiveNav('profile') },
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
        <button type="button" className="dashboard-logout" onClick={onBack}>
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
                <span className="dashboard-status-pill">{isArabic ? '2 طلبات نشطة' : '2 active orders'}</span>
              </div>
              <div className="dashboard-order-list">
                {[
                  { id: '#SP-1048', product: isArabic ? 'آيفون 16 برو' : 'iPhone 16 Pro', status: isArabic ? 'قيد التوصيل' : 'In delivery', date: isArabic ? 'الوصول المتوقع 26 ديسمبر' : 'Expected Dec 26', tone: 'purple' },
                  { id: '#SP-1021', product: isArabic ? 'سماعات سوني' : 'Sony headphones', status: isArabic ? 'تم التسليم' : 'Delivered', date: isArabic ? 'تم التسليم 18 ديسمبر' : 'Delivered Dec 18', tone: 'green' },
                ].map((order) => (
                  <article className="dashboard-order-card" key={order.id}>
                    <span className={`dashboard-order-icon ${order.tone}`}><PackageCheck size={20} /></span>
                    <div><strong>{order.product}</strong><small>{order.id} · {order.date}</small></div>
                    <span className={`dashboard-order-status ${order.tone}`}>{order.status}</span>
                    <button type="button"><ChevronRight size={16} /></button>
                  </article>
                ))}
              </div>
            </section>
          )}
          {activeNav === 'profile' && (
            <section className="dashboard-page-panel">
              <div className="dashboard-page-heading">
                <div><span>{isArabic ? 'إعداداتك وبياناتك' : 'Your details and preferences'}</span><h1>{labels.profile}</h1></div>
              </div>
              <div className="dashboard-profile-grid">
                <article className="dashboard-profile-card"><span className="profile-avatar large">S</span><div><strong>{isArabic ? 'مستخدم SPECOR' : 'SPECOR Member'}</strong><small>member@specor.com</small></div></article>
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
              {categories.map(({ title, icon: Icon, image }, index) => (
                <button key={`${title}-${index}`} type="button" className="dashboard-category-card" onClick={() => { setCategory(categories[index].id); setActiveNav('categories'); }}>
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
                      <button type="button" onClick={() => setCartCount((count) => count + 1)} aria-label={labels.add}><ShoppingBag size={16} />{cartCount > 0 ? cartCount : ''}</button>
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

export default function App() {
  const products = useCatalog();
  const [language, setLanguage] = useState<Language>('ar');
  const [view, setView] = useState<'store' | 'dashboard'>('store');
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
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

  const categories = [
    { id: 'phones' as const, icon: Smartphone, title: t.phones, sub: t.phonesSub, tone: 'category-card-blush' },
    { id: 'laptops' as const, icon: Laptop, title: t.laptops, sub: t.laptopsSub, tone: 'category-card-blue' },
    { id: 'audio' as const, icon: Headphones, title: t.audio, sub: t.audioSub, tone: 'category-card-peach' },
    { id: 'wearables' as const, icon: Watch, title: t.wearables, sub: t.wearablesSub, tone: 'category-card-green' },
  ];

  if (view === 'dashboard') {
    return (
      <DashboardView
        isArabic={isArabic}
        onBack={() => setView('store')}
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
            <button type="button" className="account-button icon-button" onClick={() => setView('dashboard')} aria-label={isArabic ? 'لوحة المتجر' : 'Store dashboard'}>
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
              <button type="button" className="button button-ink" onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}>{cartCount ? (isArabic ? 'متابعة الدفع' : 'Continue to checkout') : t.heroAction}<ArrowRight size={16} /></button>
            </div>
          </aside>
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
                <button type="button" className="button button-lime" onClick={() => { setCartCount((count) => count + 1); notify(t.demoToast); setSelectedProduct(null); }}><ShoppingBag size={16} />{t.addToCart}</button>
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
            <div className="checkout-grid">
              <div className="checkout-form">
                <label>{isArabic ? 'الاسم الكامل' : 'Full name'}<input placeholder={isArabic ? 'اسم المستلم' : 'Recipient name'} /></label>
                <label>{isArabic ? 'رقم الجوال' : 'Phone number'}<input placeholder="+966 5XX XXX XXXX" /></label>
                <label>{isArabic ? 'عنوان التوصيل' : 'Delivery address'}<input placeholder={isArabic ? 'المدينة، الحي، الشارع' : 'City, district, street'} /></label>
                <label>{isArabic ? 'طريقة الدفع' : 'Payment method'}<select defaultValue="card"><option value="card">{isArabic ? 'بطاقة بنكية' : 'Credit card'}</option><option value="cod">{isArabic ? 'الدفع عند الاستلام' : 'Cash on delivery'}</option></select></label>
              </div>
              <aside className="checkout-summary">
                <h3>{isArabic ? 'ملخص الطلب' : 'Order summary'}</h3>
                <div><span>{isArabic ? 'المنتجات' : 'Items'}</span><strong>{formatPrice(cartCount, language)}</strong></div>
                <div><span>{isArabic ? 'التوصيل' : 'Delivery'}</span><strong>{isArabic ? 'مجاني' : 'Free'}</strong></div>
                <div className="checkout-total"><span>{isArabic ? 'الإجمالي' : 'Total'}</span><strong>{cartCount ? formatPrice(cartCount * 4699, language) : '0'} <small>{isArabic ? 'ر.س' : 'SAR'}</small></strong></div>
                <button type="button" className="button button-lime" onClick={() => { setIsCheckoutOpen(false); setCartCount(0); notify(isArabic ? 'تم تأكيد طلبك التجريبي!' : 'Your demo order is confirmed!'); }}>{isArabic ? 'تأكيد الطلب' : 'Place order'}<ArrowLeft size={16} /></button>
              </aside>
            </div>
          </section>
        </div>
      )}

      {toast && <div className="toast-message" role="status"><Check size={16} />{toast}</div>}
    </main>
  );
}
