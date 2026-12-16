export interface ServiceItem {
  title: string;
  description: string;
  icon: 'code' | 'plug' | 'shop' | 'smartphone' | 'bot' | 'gauge';
  tags: string[];
}

export type ProjectCategory = 'Real Estate' | 'E-Commerce' | 'Healthcare & Corporate';

export interface ProjectItem {
  name: string;
  category: ProjectCategory;
  region: string;
  role: string;
  url?: string;
  featured?: boolean;
}

export interface PluginItem {
  name: string;
  slug: string;
  url: string;
  description: string;
  highlights: string[];
}

export const SITE_INFO = {
  brand: 'Navjivan Infotech',
  founder: 'Satish Dharavia',
  tagline: '13.6+ Years of Full-Stack, AI & E-Commerce Excellence.',
  subtext:
    'Custom Web Applications, High-Speed WordPress/Shopify Stores, Android/iOS Apps, and AI-Powered Solutions.',
  location: 'Ahmedabad, Gujarat, India',
  phone: '+91-9427771464',
  whatsappNumber: '919427771464',
  email: 'satish.navjivan@gmail.com',
};

export const STATS = [
  { value: '13.6+', label: 'Years Industry Experience' },
  { value: '30+', label: 'Live International Projects (Canada, Australia, India)' },
  { value: '2+', label: 'Official WordPress.org Plugins Published' },
  { value: '4+', label: 'Years Mobile App (Android/iOS) Experience' },
];

export const SERVICES: ServiceItem[] = [
  {
    title: 'Full-Stack Web Development',
    description:
      'Scalable custom web applications engineered with PHP, Laravel, React.js, Next.js, Vue.js, Python, and clean REST APIs.',
    icon: 'code',
    tags: ['React / Next.js', 'Laravel / PHP', 'Python & APIs'],
  },
  {
    title: 'WordPress & Custom Plugins',
    description:
      'Bespoke WordPress themes, WooCommerce architectures, advanced ACF logic, and WordPress.org-grade custom plugins.',
    icon: 'plug',
    tags: ['Custom Themes', 'WooCommerce', 'ACF & Plugins'],
  },
  {
    title: 'Shopify & E-Commerce',
    description:
      'High-converting online stores with custom Liquid templates, payment gateways, and automated shipping integrations.',
    icon: 'shop',
    tags: ['Shopify', 'Custom Templates', 'Payment & Shipping'],
  },
  {
    title: 'Mobile App Development',
    description:
      'Fast, responsive Android APK and iOS applications built with modern Next.js and Python-powered backends.',
    icon: 'smartphone',
    tags: ['Android APK', 'iOS Apps', 'Next.js & Python'],
  },
  {
    title: 'AI Integration & Automation',
    description:
      'OpenAI & ChatGPT API integrations, custom AI assistants, and intelligent workflow automation tailored to your business.',
    icon: 'bot',
    tags: ['OpenAI API', 'Custom AI Tools', 'Workflows'],
  },
  {
    title: 'Speed & Core Web Vitals',
    description:
      'Deep performance optimization, server & page caching, MySQL database cleanup, and CDN setup for 90+ PageSpeed scores.',
    icon: 'gauge',
    tags: ['Core Web Vitals', 'DB Cleanup', 'CDN & Caching'],
  },
];

export const PORTFOLIO_CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Healthcare & Corporate',
  'E-Commerce',
  'Real Estate',
];

export const PROJECTS: ProjectItem[] = [
  // 5 Newly Added Live Projects
  {
    name: 'Shivalik Hospital',
    category: 'Healthcare & Corporate',
    region: 'India',
    role: 'Full-Stack Web App, Responsive UI & Patient Appointment Flow',
    url: 'https://shivalikhospital.vercel.app/',
    featured: true,
  },
  {
    name: 'My Decorative',
    category: 'E-Commerce',
    region: 'India',
    role: 'E-Commerce Storefront, Custom Theme & Speed Optimization',
    url: 'https://mydecorative.com/',
    featured: true,
  },
  {
    name: 'Sattva Magic',
    category: 'E-Commerce',
    region: 'India',
    role: 'Custom Store Setup, Product Catalog & Checkout Integration',
    url: 'https://sattvamagic.com/',
    featured: true,
  },
  {
    name: 'Beddham',
    category: 'E-Commerce',
    region: 'India',
    role: 'Modern React / Next.js Storefront & UI/UX Development',
    url: 'https://beddham.vercel.app/',
    featured: true,
  },
  {
    name: 'Harvi',
    category: 'Healthcare & Corporate',
    region: 'India',
    role: 'Custom Frontend Architecture & Performance Optimization',
    url: 'https://harvi-three.vercel.app/',
    featured: true,
  },
  // Real Estate & Corporate (Canada)
  {
    name: 'Lancaster Homes',
    category: 'Real Estate',
    region: 'Canada',
    role: 'Custom WordPress Theme, Interactive Floorplans & Speed Optimization',
  },
  {
    name: 'Royal Homes',
    category: 'Real Estate',
    region: 'Canada',
    role: 'Full-Stack Custom Development, ACF Architecture & API Integration',
  },
  {
    name: 'Parkview Homes',
    category: 'Real Estate',
    region: 'Canada',
    role: 'Custom Theme Engineering, Lead Capture & Core Web Vitals',
  },
  {
    name: 'Altitude at Blue',
    category: 'Real Estate',
    region: 'Canada',
    role: 'Custom Real Estate Portal, Property Listings & Performance Tuning',
  },
  {
    name: 'Central Peak Residences',
    category: 'Real Estate',
    region: 'Canada',
    role: 'Responsive Custom Build, Interactive Map & SEO Optimization',
  },
  {
    name: 'Coolaid Studios',
    category: 'Healthcare & Corporate',
    region: 'Canada',
    role: 'Custom Agency Website, Portfolio Showcase & Asset Optimization',
  },
  // E-Commerce (Australia & India)
  {
    name: 'Shop Gulab',
    category: 'E-Commerce',
    region: 'India',
    role: 'WooCommerce Storefront, Payment Gateway & Speed Optimization',
  },
  {
    name: 'Gulab Oils',
    category: 'E-Commerce',
    region: 'India',
    role: 'Custom E-Commerce Development, Catalog & Checkout Flow',
  },
  {
    name: 'Mattress Discount',
    category: 'E-Commerce',
    region: 'Australia',
    role: 'Custom Storefront, Shipping Rules & Core Web Vitals Optimization',
  },
  {
    name: 'Gardening Tools Online',
    category: 'E-Commerce',
    region: 'Australia',
    role: 'E-Commerce Architecture, Bulk Catalog & Database Optimization',
  },
];

export const WP_PLUGINS: PluginItem[] = [
  {
    name: 'Flexible Custom Post Type Order',
    slug: 'flexible-custom-post-type-order',
    url: 'https://wordpress.org/plugins/flexible-custom-post-type-order/',
    description:
      'Lightweight, intuitive drag-and-drop ordering for custom post types and pages in WordPress without bloating the admin.',
    highlights: ['Drag & Drop UI', 'Custom Post Types', 'Zero Frontend Overhead'],
  },
  {
    name: 'Remove Revision Dummy Content WP',
    slug: 'remove-revision-dummy-content-wp',
    url: 'https://wordpress.org/plugins/remove-revision-dummy-content-wp/',
    description:
      'One-click database cleanup utility that safely purges old post revisions and dummy content to keep WordPress fast and lean.',
    highlights: ['Database Cleanup', 'Faster Queries', 'Safe One-Click Purge'],
  },
];

export const TECH_STACK = [
  {
    group: 'Frontend',
    items: ['React.js', 'Next.js', 'Vue.js', 'HTML5 / CSS3', 'JavaScript / TypeScript', 'Tailwind CSS'],
  },
  {
    group: 'Backend',
    items: ['PHP', 'Laravel', 'CodeIgniter', 'Python', 'MySQL', 'REST APIs'],
  },
  {
    group: 'CMS & E-Commerce',
    items: ['WordPress', 'WooCommerce', 'Shopify', 'ACF Pro', 'Custom Plugins'],
  },
  {
    group: 'AI & Mobile',
    items: ['OpenAI / ChatGPT API', 'Android APK', 'iOS Apps', 'AI Automation'],
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement & Ideation',
    description: 'Deep-dive into your business goals, user flows, and technical architecture before writing a single line of code.',
  },
  {
    step: '02',
    title: 'UI/UX & Agile Development',
    description: 'Clean, modular coding with regular milestone demos so you see steady, transparent progress.',
  },
  {
    step: '03',
    title: 'Testing & Speed Optimization',
    description: 'Rigorous QA, security hardening, Core Web Vitals tuning, and cross-device bug fixing.',
  },
  {
    step: '04',
    title: 'Launch & Support',
    description: 'Zero-downtime deployment, monitoring, and reliable ongoing maintenance as your business scales.',
  },
];

export const ABOUT_INFO = {
  heading: 'Built on 13.6+ Years of Hands-On Engineering',
  story:
    'Founded by Satish Dharavia (MCA), Navjivan Infotech bridges enterprise-grade engineering with agile execution. Over 13.6+ years, we have partnered with agencies and direct brands across Canada, Australia, and India to ship 30+ live platforms, publish official WordPress.org plugins, and deliver fast, scalable web, mobile, and AI solutions.',
  highlights: [
    'MCA-qualified engineering leadership with 13.6+ years in production',
    'Direct experience with international agencies in Canada & Australia',
    'Published open-source contributor on WordPress.org',
    'End-to-end ownership from architecture to Core Web Vitals & launch',
  ],
};
