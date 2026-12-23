import { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  native: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr' },
  { code: 'ar', label: 'Egyptian Arabic', native: 'مصري', dir: 'rtl' },
  { code: 'fr', label: 'French', native: 'Français', dir: 'ltr' },
  { code: 'am', label: 'Amharic', native: 'አማርኛ', dir: 'ltr' },
  { code: 'tl', label: 'Tagalog', native: 'Tagalog', dir: 'ltr' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  { code: 'ur', label: 'Urdu', native: 'اردو', dir: 'rtl' },
];

export interface TranslationStrings {
  navHome: string;
  navWorkers: string;
  navJobs: string;
  navCompanyJobs: string;
  navVerifiedJobs: string;
  navHelp: string;
  navChat: string;
  navLogin: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaMadam: string;
  ctaWorker: string;
  badgeFlat: string;
  badgeVilla: string;
  badgeLegal: string;
  femaleTab: string;
  maleTab: string;
  verifiedBadge: string;
  premiumVerified: string;
  goAndComeBadge: string;
  legalResBadge: string;
  onHoldBanner: string;
  noUpfrontWarning: string;
  liveChatBtn: string;
  reportBtn: string;
  blockBtn: string;
  phoneHiddenNote: string;
  applyEmail: string;
  applyWhatsapp: string;
  protectionTitle: string;
  businessRulesTitle: string;
}

const BASE_EN: TranslationStrings = {
  navHome: 'Home',
  navWorkers: 'Find Workers',
  navJobs: 'Find Jobs',
  navCompanyJobs: 'Company Jobs',
  navVerifiedJobs: 'Verified Jobs',
  navHelp: 'Help',
  navChat: 'Live Chat',
  navLogin: 'Login',
  heroTitle: 'Find Trusted Worker / Find a Madam',
  heroSubtitle:
    'Workers from Nigeria, Benin Republic, Togo, Ghana, Cameroon, Sudan, Ethiopia, Kenya, Sierra Leone, Philippines, Indonesia in Egypt. Safe, Fair, Verified.',
  ctaMadam: 'I am Madam / Company - Post Job',
  ctaWorker: 'I am Worker - Create Free Profile',
  badgeFlat: 'Flat 11,000 EGP+',
  badgeVilla: 'Villa 15,000 EGP+',
  badgeLegal: 'Legal Residence 15,000 EGP+',
  femaleTab: 'Female Workers',
  maleTab: 'Male Workers',
  verifiedBadge: 'Verified',
  premiumVerified: 'Premium Verified',
  goAndComeBadge: 'Go-and-Come 9–5',
  legalResBadge: 'Legal Residence',
  onHoldBanner: 'PROFILE ON HOLD - App Service Fee 500 EGP Not Paid',
  noUpfrontWarning:
    'NO Upfront Payment — If any company asks for upfront payment, report immediately (Na scam).',
  liveChatBtn: 'Live Chat Admin',
  reportBtn: 'Report',
  blockBtn: 'Block',
  phoneHiddenNote: 'Phone hidden until contract secured',
  applyEmail: 'Apply via Email',
  applyWhatsapp: 'Apply via WhatsApp',
  protectionTitle: 'Protection & Care Policy',
  businessRulesTitle: 'Fair Rules, Fees & Penalties',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: BASE_EN,
  ar: {
    navHome: 'الرئيسية',
    navWorkers: 'ابحث عن عاملات',
    navJobs: 'الوظائف',
    navCompanyJobs: 'وظائف الشركات',
    navVerifiedJobs: 'وظائف موثقة',
    navHelp: 'مساعدة',
    navChat: 'دردشة الأدمن',
    navLogin: 'تسجيل الدخول',
    heroTitle: 'لاقي عاملة موثوقة / لاقي مدام',
    heroSubtitle:
      'عاملات وعمال من نيجيريا، بنين، توجو، غانا، الكاميرون، السودان، إثيوبيا، كينيا، سيراليون، الفلبين، وإندونيسيا في مصر. أمان، عدل، وتوثيق.',
    ctaMadam: 'أنا مدام / شركة - انشر وظيفة',
    ctaWorker: 'أنا عاملة / عامل - اعمل بروفايل مجاني',
    badgeFlat: 'شقة 11,000 ج.م+',
    badgeVilla: 'فيلا 15,000 ج.م+',
    badgeLegal: 'إقامة قانونية 15,000 ج.م+',
    femaleTab: 'عاملات',
    maleTab: 'عمال',
    verifiedBadge: 'موثّق',
    premiumVerified: 'موثّق بريميوم',
    goAndComeBadge: 'ذهاب وعودة 9–5',
    legalResBadge: 'إقامة قانونية',
    onHoldBanner: 'الحساب موقوف - رسوم الخدمة 500 ج.م غير مدفوعة',
    noUpfrontWarning: 'ممنوع أي دفع مقدم — لو أي شركة طلبت فلوس مقدم بلّغ فوراً (نصب).',
    liveChatBtn: 'كلم الأدمن لايف',
    reportBtn: 'إبلاغ',
    blockBtn: 'حظر',
    phoneHiddenNote: 'الرقم مخفي حتى توقيع العقد',
    applyEmail: 'التقديم بالإيميل',
    applyWhatsapp: 'التقديم بواتساب',
    protectionTitle: 'سياسة الحماية والرعاية',
    businessRulesTitle: 'القوانين والرسوم والغرامات',
  },
  fr: {
    ...BASE_EN,
    navHome: 'Accueil',
    navWorkers: 'Travailleurs',
    navJobs: 'Emplois',
    navCompanyJobs: 'Entreprises',
    navVerifiedJobs: 'Vérifiés',
    navHelp: 'Aide',
    navChat: 'Chat Admin',
    navLogin: 'Connexion',
    heroTitle: 'Trouvez une aide de confiance / Une Madame',
    heroSubtitle:
      'Travailleurs du Nigeria, Bénin, Togo, Ghana, Cameroun, Soudan, Éthiopie, Kenya, Sierra Leone, Philippines et Indonésie en Égypte. Sûr, Juste, Vérifié.',
    ctaMadam: 'Je suis Madame / Entreprise - Publier',
    ctaWorker: 'Je suis Travailleur - Profil Gratuit',
    badgeFlat: 'Appartement 11 000 EGP+',
    badgeVilla: 'Villa 15 000 EGP+',
    badgeLegal: 'Résidence Légale 15 000 EGP+',
    femaleTab: 'Femmes',
    maleTab: 'Hommes',
    verifiedBadge: 'Vérifié',
    premiumVerified: 'Vérifié Premium',
    goAndComeBadge: 'Aller-Retour 9h–17h',
    legalResBadge: 'Résidence Légale',
    liveChatBtn: 'Chat Admin Direct',
    reportBtn: 'Signaler',
    blockBtn: 'Bloquer',
    phoneHiddenNote: 'Numéro masqué jusqu’au contrat',
    applyEmail: 'Postuler par Email',
    applyWhatsapp: 'Postuler via WhatsApp',
  },
  am: {
    ...BASE_EN,
    navHome: 'መነሻ',
    navWorkers: 'ሰራተኞች',
    navJobs: 'ስራዎች',
    navCompanyJobs: 'የድርጅት ስራዎች',
    navVerifiedJobs: 'የተረጋገጡ ስራዎች',
    navHelp: 'እርዳታ',
    navChat: 'አድሚን ቻት',
    navLogin: 'ግባ',
    heroTitle: 'ታማኝ ሰራተኛ ያግኙ / ማዳም ያግኙ',
    ctaMadam: 'እኔ ማዳም / ድርጅት ነኝ - ስራ ለጥፍ',
    ctaWorker: 'እኔ ሰራተኛ ነኝ - ነፃ ፕሮፋይል ፍጠር',
    femaleTab: 'ሴት ሰራተኞች',
    maleTab: 'ወንድ ሰራተኞች',
    verifiedBadge: 'የተረጋገጠ',
    liveChatBtn: 'ከአድሚን ጋር ያውሩ',
    reportBtn: 'ሪፖርት',
    blockBtn: 'አግድ',
  },
  tl: {
    ...BASE_EN,
    navHome: 'Home',
    navWorkers: 'Hanapin',
    navJobs: 'Mga Trabaho',
    navCompanyJobs: 'Kumpanya',
    navVerifiedJobs: 'Verified Jobs',
    navHelp: 'Tulong',
    navChat: 'Live Chat',
    navLogin: 'Mag-login',
    heroTitle: 'Hanap ng Mapagkakatiwalaang Worker / Madam',
    ctaMadam: 'Madam / Kumpanya - Mag-post ng Trabaho',
    ctaWorker: 'Worker Ako - Libreng Profile',
    femaleTab: 'Babae',
    maleTab: 'Lalaki',
    verifiedBadge: 'Verified',
    liveChatBtn: 'I-chat ang Admin',
    reportBtn: 'I-report',
    blockBtn: 'I-block',
    phoneHiddenNote: 'Nakatago ang telepono hanggang may kontrata',
  },
  hi: {
    ...BASE_EN,
    navHome: 'होम',
    navWorkers: 'वर्कर खोजें',
    navJobs: 'जॉब्स',
    navCompanyJobs: 'कंपनी जॉब्स',
    navVerifiedJobs: 'वेरीफाइड जॉब्स',
    navHelp: 'मदद',
    navChat: 'लाइव चैट',
    navLogin: 'लॉगिन',
    heroTitle: 'भरोसेमंद वर्कर / मैडम खोजें',
    ctaMadam: 'मैं मैडम / कंपनी हूँ - जॉब पोस्ट करें',
    ctaWorker: 'मैं वर्कर हूँ - फ्री प्रोफाइल बनाएं',
    femaleTab: 'महिला वर्कर',
    maleTab: 'पुरुष वर्कर',
    verifiedBadge: 'वेरीफाइड',
    liveChatBtn: 'एडमिन से चैट करें',
    reportBtn: 'रिपोर्ट',
    blockBtn: 'ब्लॉक',
  },
  ur: {
    ...BASE_EN,
    navHome: 'ہوم',
    navWorkers: 'ورکرز تلاش کریں',
    navJobs: 'نوکریاں',
    navCompanyJobs: 'کمپنی جابز',
    navVerifiedJobs: 'تصدیق شدہ جابز',
    navHelp: 'مدد',
    navChat: 'لائیو چیٹ',
    navLogin: 'لاگ ان',
    heroTitle: 'قابل اعتماد ورکر / میڈم تلاش کریں',
    ctaMadam: 'میں میڈم / کمپنی ہوں - جاب پوسٹ کریں',
    ctaWorker: 'میں ورکر ہوں - مفت پروفائل بنائیں',
    badgeFlat: 'فلیٹ 11,000 EGP+',
    badgeVilla: 'ولا 15,000 EGP+',
    badgeLegal: 'قانونی رہائش 15,000 EGP+',
    femaleTab: 'خواتین ورکرز',
    maleTab: 'مرد ورکرز',
    verifiedBadge: 'تصدیق شدہ',
    liveChatBtn: 'ایڈمن سے بات کریں',
    reportBtn: 'رپورٹ کریں',
    blockBtn: 'بلاک کریں',
    phoneHiddenNote: 'معاہدے تک فون نمبر خفیہ رہتا ہے',
  },
};
