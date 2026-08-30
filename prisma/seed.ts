import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed with complete category coverage and dynamic sale engine...');

  // 1. Clean up existing tables safely
  await prisma.supportMessage.deleteMany();
  await prisma.supportConversation.deleteMany();
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users (Admin & Customer)
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const userPasswordHash = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@solearchive.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      phone: '+92 300 1234567',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Hassan Raza',
      email: 'user@solearchive.com',
      passwordHash: userPasswordHash,
      role: 'CUSTOMER',
      phone: '+92 321 7654321',
    },
  });

  console.log('✅ Created Admin & Customer accounts');

  // 3. Create Categories (Ensuring EVERY category requested has products)
  const categoriesData = [
    { name: "Men's Footwear", slug: 'men', image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=600&fit=crop' },
    { name: "Women's Footwear", slug: 'women', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600&fit=crop' },
    { name: "Kids' Footwear", slug: 'kids', image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=600&fit=crop' },
    { name: 'Sneakers & Streetwear', slug: 'sneakers', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=600&fit=crop' },
    { name: 'Running Performance', slug: 'running', image: 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=600&fit=crop' },
    { name: 'Sports & Athletics', slug: 'sports', image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=600&fit=crop' },
    { name: 'Casual & Everyday', slug: 'casual', image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=600&fit=crop' },
    { name: 'Formal & Dress Shoes', slug: 'formal', image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=600&fit=crop' },
    { name: 'Boots & Outdoor', slug: 'boots', image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=600&fit=crop' },
    { name: 'Training & Gym', slug: 'training', image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?q=80&w=600&fit=crop' },
    { name: 'Lifestyle & Retro', slug: 'lifestyle', image: 'https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?q=80&w=600&fit=crop' },
  ];

  const categoriesMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categoriesMap[cat.slug] = created.id;
  }

  // 4. Create Brands
  const brandsData = [
    { name: 'Nike', slug: 'nike', logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=200&fit=crop' },
    { name: 'Adidas', slug: 'adidas', logo: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?q=80&w=200&fit=crop' },
    { name: 'New Balance', slug: 'new-balance', logo: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=200&fit=crop' },
    { name: 'Yeezy', slug: 'yeezy', logo: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?q=80&w=200&fit=crop' },
    { name: 'Puma', slug: 'puma', logo: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?q=80&w=200&fit=crop' },
    { name: 'Converse', slug: 'converse', logo: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?q=80&w=200&fit=crop' },
    { name: 'Timberland', slug: 'timberland', logo: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=200&fit=crop' },
    { name: 'Oxford Heritage', slug: 'oxford-heritage', logo: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=200&fit=crop' },
  ];

  const brandsMap: Record<string, string> = {};
  for (const b of brandsData) {
    const created = await prisma.brand.create({ data: b });
    brandsMap[b.slug] = created.id;
  }

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  const tenDaysFuture = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);
  const thirtyDaysFuture = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  // 5. Realistic Products across EVERY category
  const products = [
    // --- SNEAKERS & STREETWEAR ---
    {
      name: 'Air Jordan 1 Retro High OG Dark Mocha',
      slug: 'air-jordan-1-retro-high-og-dark-mocha',
      sku: 'AJ1-MOCHA-001',
      brandSlug: 'nike',
      categorySlug: 'sneakers',
      gender: 'MEN',
      description: 'The Air Jordan 1 Retro High OG Dark Mocha features a premium white leather upper with Dark Mocha nubuck overlays and contrasting black leather detailing.',
      price: 48999,
      regularPrice: 55000,
      salePrice: 48999,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: false,
      colors: [
        { color: 'Dark Mocha', colorCode: '#4b382a', image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=800&fit=crop' },
        { color: 'Triple Black', colorCode: '#111111', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['jordan', 'high-top', 'leather', 'retro', 'sneakers'],
    },
    {
      name: 'Nike Dunk Low Retro Panda',
      slug: 'nike-dunk-low-panda',
      sku: 'NK-DUNK-PANDA',
      brandSlug: 'nike',
      categorySlug: 'sneakers',
      gender: 'UNISEX',
      description: 'The definitive streetwear staple. White leather base with smooth black leather overlays and classic rubber cupsole cushioning.',
      price: 32500,
      regularPrice: 38000,
      salePrice: 32500,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: false,
      colors: [
        { color: 'Panda B&W', colorCode: '#000000', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=800&fit=crop' },
        { color: 'Pure White', colorCode: '#ffffff', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop' },
      ],
      sizes: ['7', '8', '9', '10', '11'],
      tags: ['dunk', 'panda', 'streetwear', 'trending', 'sneakers'],
    },

    // --- MEN'S FOOTWEAR ---
    {
      name: 'Adidas Yeezy Boost 350 V2 Onyx',
      slug: 'yeezy-boost-350-v2-onyx',
      sku: 'YZY-350-ONYX',
      brandSlug: 'yeezy',
      categorySlug: 'men',
      gender: 'MEN',
      description: 'Breathable Primeknit upper in sleek stealth black, sitting atop a responsive full-length enclosed Boost midsole with ribbed translucent sidewalls.',
      price: 54999,
      regularPrice: 62000,
      salePrice: 54999,
      saleStart: thirtyDaysAgo,
      saleEnd: fiveDaysAgo, // EXPIRED SALE -> Should auto-revert to 62000
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: true,
      colors: [
        { color: 'Onyx Black', colorCode: '#1a1a1a', image: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?q=80&w=800&fit=crop' },
        { color: 'Cloud White', colorCode: '#f3f4f6', image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '8.5', '9', '9.5', '10', '11'],
      tags: ['yeezy', 'boost', 'primeknit', 'stealth', 'men'],
    },
    {
      name: 'Nike Air Max Plus TN Drift',
      slug: 'nike-air-max-plus-tn-drift',
      sku: 'NK-TN-DRIFT',
      brandSlug: 'nike',
      categorySlug: 'men',
      gender: 'MEN',
      description: 'Defiant style featuring gradient flame synthetic cages and dual Tuned Air heel units for street superiority.',
      price: 46000,
      regularPrice: 46000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: true,
      colors: [
        { color: 'Hyper Crimson', colorCode: '#e11d48', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&fit=crop' },
        { color: 'Volt Electric', colorCode: '#84cc16', image: 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['air-max', 'tn', 'tuned-air', 'men'],
    },

    // --- WOMEN'S FOOTWEAR ---
    {
      name: 'Puma RS-X3 Puzzle Gradient Trainer',
      slug: 'puma-rs-x3-puzzle-gradient',
      sku: 'PMA-RSX3-PUZZLE',
      brandSlug: 'puma',
      categorySlug: 'women',
      gender: 'WOMEN',
      description: 'Extreme proportions and bold mesh layering define the RS-X3. Featuring Puma Running System cushioning in vibrant pastels.',
      price: 24500,
      regularPrice: 29000,
      salePrice: 24500,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1588117260148-b47818741c74?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: false,
      colors: [
        { color: 'Pastel Multi', colorCode: '#f472b6', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=800&fit=crop' },
        { color: 'Blush Pink', colorCode: '#fbcfe8', image: 'https://images.unsplash.com/photo-1588117260148-b47818741c74?q=80&w=800&fit=crop' },
      ],
      sizes: ['5', '6', '7', '8'],
      tags: ['puma', 'chunky', 'women', 'running-system'],
    },
    {
      name: "Nike Air Force 1 '07 Triple White",
      slug: 'nike-air-force-1-07-triple-white',
      sku: 'NK-AF1-WHT',
      brandSlug: 'nike',
      categorySlug: 'women',
      gender: 'WOMEN',
      description: 'The radiance lives on. Crisp leather edges, stitched overlays, and legendary Nike Air cushioning provide unmatched everyday comfort.',
      price: 29999,
      regularPrice: 34000,
      salePrice: 29999,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: false,
      colors: [
        { color: 'Triple White', colorCode: '#ffffff', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop' },
        { color: 'Triple Black', colorCode: '#000000', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=800&fit=crop' },
      ],
      sizes: ['5.5', '6', '6.5', '7', '8'],
      tags: ['air-force', 'clean', 'leather', 'essential', 'women'],
    },

    // --- KIDS' FOOTWEAR ---
    {
      name: 'Nike Air Force 1 Low Kids Edition',
      slug: 'nike-air-force-1-kids-edition',
      sku: 'NK-AF1-KIDS',
      brandSlug: 'nike',
      categorySlug: 'kids',
      gender: 'KIDS',
      description: 'Scaled-down icon tailored for developing feet. Real and synthetic leather upper provides durability, padded collar ensures plush support.',
      price: 18500,
      regularPrice: 21000,
      salePrice: 18500,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Triple White', colorCode: '#ffffff', image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&fit=crop' },
        { color: 'Black & Gold', colorCode: '#ca8a04', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop' },
      ],
      sizes: ['3Y', '4Y', '5Y', '6Y'],
      tags: ['kids', 'youth', 'sneakers', 'af1'],
    },
    {
      name: 'Nike Court Borough Mid 2 Kids High Top',
      slug: 'nike-court-borough-mid-2-kids',
      sku: 'NK-BOROUGH-KD',
      brandSlug: 'nike',
      categorySlug: 'kids',
      gender: 'KIDS',
      description: 'Retro hoops look tailored for kids with ankle support, hook-and-loop security strap, and durable rubber cupsoles.',
      price: 16500,
      regularPrice: 19000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Black / Red', colorCode: '#dc2626', image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=800&fit=crop' },
        { color: 'All White', colorCode: '#ffffff', image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&fit=crop' },
      ],
      sizes: ['2Y', '3Y', '4Y', '5Y'],
      tags: ['kids', 'basketball', 'mid-top', 'durable'],
    },

    // --- RUNNING PERFORMANCE ---
    {
      name: 'Nike Air Max 270 React Infrared',
      slug: 'nike-air-max-270-react-infrared',
      sku: 'NK-AM270-INFRA',
      brandSlug: 'nike',
      categorySlug: 'running',
      gender: 'MEN',
      description: 'Max Air 270 unit delivers 270 degrees of peerless underfoot air cushion, paired with ultra-smooth Nike React foam.',
      price: 36000,
      regularPrice: 42000,
      salePrice: 36000,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: true,
      colors: [
        { color: 'Infrared Red', colorCode: '#e11d48', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&fit=crop' },
        { color: 'Volt Green', colorCode: '#ccff00', image: 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['air-max', 'running', 'comfort', 'react'],
    },
    {
      name: 'Adidas Ultraboost Light Running Shoes',
      slug: 'adidas-ultraboost-light-runner',
      sku: 'ADS-UB-LIGHT',
      brandSlug: 'adidas',
      categorySlug: 'running',
      gender: 'MEN',
      description: 'Experience epic energy with the lightest Ultraboost ever made. Featuring revolutionary Light BOOST foam and Continental rubber outsole.',
      price: 44000,
      regularPrice: 50000,
      salePrice: 44000,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: true,
      colors: [
        { color: 'Core Black', colorCode: '#111111', image: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?q=80&w=800&fit=crop' },
        { color: 'Cobalt Blue', colorCode: '#1d4ed8', image: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '9.5', '10', '11'],
      tags: ['running', 'ultraboost', 'marathon', 'performance'],
    },
    {
      name: 'Nike Air Zoom Pegasus 40 Road Runner',
      slug: 'nike-air-zoom-pegasus-40',
      sku: 'NK-PEG40-RD',
      brandSlug: 'nike',
      categorySlug: 'running',
      gender: 'UNISEX',
      description: 'The workhorse with wings. Two Zoom Air pods combined with lightweight React foam deliver smooth transitions and all-day endurance.',
      price: 33500,
      regularPrice: 38000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Royal Blue', colorCode: '#2563eb', image: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?q=80&w=800&fit=crop' },
        { color: 'Midnight Black', colorCode: '#0f172a', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '9.5', '10', '11'],
      tags: ['pegasus', 'marathon', 'running', 'zoom-air'],
    },

    // --- SPORTS & ATHLETICS ---
    {
      name: 'Nike Zoom Freak 5 Basketball Shoe',
      slug: 'nike-zoom-freak-5-basketball',
      sku: 'NK-FREAK-5',
      brandSlug: 'nike',
      categorySlug: 'sports',
      gender: 'MEN',
      description: 'Engineered for Giannis-level bursts of speed and multi-directional cuts. Springy top-loaded Zoom Air unit in the forefoot.',
      price: 35000,
      regularPrice: 40000,
      salePrice: 35000,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: true,
      colors: [
        { color: 'Greek Coast Blue', colorCode: '#0284c7', image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop' },
        { color: 'Black Gold', colorCode: '#ca8a04', image: 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['basketball', 'sports', 'zoom', 'freak'],
    },
    {
      name: 'Puma Court Rider Chaos Basketball',
      slug: 'puma-court-rider-chaos',
      sku: 'PMA-RIDER-CHAOS',
      brandSlug: 'puma',
      categorySlug: 'sports',
      gender: 'UNISEX',
      description: 'High-abrasion sticky rubber outsole provides supreme court grip, complemented by responsive ProFoam cushioning.',
      price: 26000,
      regularPrice: 30000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Neon Lime', colorCode: '#84cc16', image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop' },
        { color: 'Jet Black', colorCode: '#0f172a', image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['sports', 'basketball', 'court'],
    },

    // --- CASUAL & EVERYDAY ---
    {
      name: 'New Balance 550 White Grey Vintage',
      slug: 'new-balance-550-white-grey',
      sku: 'NB-550-WHTGRY',
      brandSlug: 'new-balance',
      categorySlug: 'casual',
      gender: 'UNISEX',
      description: 'A tribute to 90s pro basketballers. Clean white leather upper with suede toe caps and subtle neutral grey accents.',
      price: 28500,
      regularPrice: 32000,
      salePrice: 28500,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: false,
      colors: [
        { color: 'White Grey', colorCode: '#d1d5db', image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop' },
        { color: 'Forest Green', colorCode: '#1e3a1e', image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop' },
      ],
      sizes: ['7.5', '8', '9', '10', '10.5'],
      tags: ['new-balance', 'retro', 'lifestyle', '550', 'casual'],
    },
    {
      name: 'Converse Chuck 70 Vintage Canvas High Top',
      slug: 'converse-chuck-70-vintage-canvas',
      sku: 'CNV-70-HIGH',
      brandSlug: 'converse',
      categorySlug: 'casual',
      gender: 'UNISEX',
      description: 'Crafted with heavyweight 12oz organic canvas, winged tongue stitching, and glossy egret foxing for timeless authentic flair.',
      price: 19500,
      regularPrice: 22000,
      salePrice: 19500,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Classic Black', colorCode: '#000000', image: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?q=80&w=800&fit=crop' },
        { color: 'Crimson Red', colorCode: '#b91c1c', image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&fit=crop' },
      ],
      sizes: ['7', '8', '9', '10', '11'],
      tags: ['converse', 'canvas', 'high-top', 'classic', 'casual'],
    },
    {
      name: 'Sole Street Sport Casual Slip-On Knit',
      slug: 'sole-street-sport-casual-slip-on',
      sku: 'SL-SLIPON-01',
      brandSlug: 'adidas',
      categorySlug: 'casual',
      gender: 'UNISEX',
      description: 'Ultra-lightweight stretch mesh upper slips on like a sock. Memory foam insole provides cloud-like support for everyday commuting.',
      price: 17999,
      regularPrice: 21000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Charcoal Grey', colorCode: '#374151', image: 'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?q=80&w=800&fit=crop' },
        { color: 'Oatmeal Heather', colorCode: '#e5e7eb', image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&fit=crop' },
      ],
      sizes: ['7', '8', '9', '10', '11'],
      tags: ['slip-on', 'knit', 'lightweight', 'breathable', 'casual'],
    },

    // --- FORMAL & DRESS SHOES ---
    {
      name: 'Heritage Italian Calfskin Oxford Dress Shoe',
      slug: 'heritage-italian-calfskin-oxford-shoe',
      sku: 'OXF-ITL-HERITAGE',
      brandSlug: 'oxford-heritage',
      categorySlug: 'formal',
      gender: 'MEN',
      description: 'Handcrafted full-grain Italian calfskin leather with closed-lacing system and Goodyear welted sole. Quintessential luxury for black-tie affairs.',
      price: 34500,
      regularPrice: 40000,
      salePrice: 34500,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Espresso Brown', colorCode: '#3e2723', image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800&fit=crop' },
        { color: 'Polished Black', colorCode: '#000000', image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=800&fit=crop' },
      ],
      sizes: ['7', '8', '9', '10', '11'],
      tags: ['formal', 'oxford', 'calfskin', 'handcrafted'],
    },
    {
      name: 'Handcrafted Heritage Wingtip Brogue Derby',
      slug: 'handcrafted-wingtip-brogue-derby',
      sku: 'BRG-DERBY-01',
      brandSlug: 'oxford-heritage',
      categorySlug: 'formal',
      gender: 'MEN',
      description: 'Intricate decorative perforations, medallion toe detailing, and stacked leather heels constructed from burnished cognac leather.',
      price: 36500,
      regularPrice: 42000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Cognac Tan', colorCode: '#8d6e63', image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=800&fit=crop' },
        { color: 'Obsidian Black', colorCode: '#18181b', image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['formal', 'brogue', 'derby', 'wedding'],
    },

    // --- BOOTS & OUTDOOR ---
    {
      name: 'Timberland 6-Inch Premium Waterproof Boot',
      slug: 'timberland-6-inch-premium-waterproof-boot',
      sku: 'TMB-6INCH-WTR',
      brandSlug: 'timberland',
      categorySlug: 'boots',
      gender: 'MEN',
      description: 'Crafted with premium waterproof nubuck leather, seam-sealed construction, rustproof hardware, and direct-attach lug soles.',
      price: 39999,
      regularPrice: 45000,
      salePrice: 39999,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: false,
      colors: [
        { color: 'Wheat Nubuck', colorCode: '#d97706', image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=800&fit=crop' },
        { color: 'Jet Black', colorCode: '#0f172a', image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11', '12'],
      tags: ['boots', 'waterproof', 'leather', 'outdoor'],
    },
    {
      name: 'Heritage Classic Chelsea Boot Rugged Leather',
      slug: 'heritage-classic-chelsea-boot',
      sku: 'CHL-RUGGED-01',
      brandSlug: 'oxford-heritage',
      categorySlug: 'boots',
      gender: 'UNISEX',
      description: 'Elastic side gussets and pull tabs for effortless entry. Crafted with oiled leather that patinas beautifully over time.',
      price: 32000,
      regularPrice: 36000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: true,
      colors: [
        { color: 'Tobacco Brown', colorCode: '#5d4037', image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=800&fit=crop' },
        { color: 'Matte Black', colorCode: '#1e293b', image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['chelsea', 'boots', 'leather', 'autumn'],
    },

    // --- TRAINING & GYM ---
    {
      name: 'Nike Metcon 9 Cross Training Shoe',
      slug: 'nike-metcon-9-training-shoe',
      sku: 'NK-MTC9-GYM',
      brandSlug: 'nike',
      categorySlug: 'training',
      gender: 'MEN',
      description: 'Engineered with a larger Hyperlift plate in the heel and extended rubber rope wrap for intense deadlifts, squats, and rope climbs.',
      price: 31000,
      regularPrice: 35000,
      salePrice: 31000,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop',
      ],
      isFeatured: true,
      isNewDrop: true,
      colors: [
        { color: 'Anthracite Black', colorCode: '#1f2937', image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop' },
        { color: 'Laser Orange', colorCode: '#ea580c', image: 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '10.5', '11'],
      tags: ['training', 'metcon', 'crossfit', 'gym'],
    },
    {
      name: 'Puma Fuse 2.0 Strength Training Shoe',
      slug: 'puma-fuse-2-strength-trainer',
      sku: 'PMA-FUSE-2',
      brandSlug: 'puma',
      categorySlug: 'training',
      gender: 'MEN',
      description: 'Built with input from elite athletes. Features a wide toe box for stability, PUMAGRIP rubber traction, and internal shock absorption.',
      price: 23500,
      regularPrice: 27000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Pure White', colorCode: '#f8fafc', image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?q=80&w=800&fit=crop' },
        { color: 'Castlerock Grey', colorCode: '#475569', image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '9', '10', '11'],
      tags: ['puma', 'strength', 'powerlifting', 'gym', 'training'],
    },

    // --- LIFESTYLE & RETRO ---
    {
      name: 'Adidas Originals Forum 84 Low Classic',
      slug: 'adidas-forum-84-low-classic',
      sku: 'ADS-FRM-84',
      brandSlug: 'adidas',
      categorySlug: 'lifestyle',
      gender: 'MEN',
      description: 'Premium vintage leather upper accompanied by the signature criss-cross ankle strap system and classic basketball tread.',
      price: 27500,
      regularPrice: 31000,
      salePrice: 27500,
      saleStart: thirtyDaysAgo,
      saleEnd: tenDaysFuture, // ACTIVE SALE
      isSale: true,
      images: [
        'https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'Cloud White/Blue', colorCode: '#3b82f6', image: 'https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?q=80&w=800&fit=crop' },
        { color: 'Off-White Navy', colorCode: '#1e3a8a', image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '8.5', '9', '10', '11'],
      tags: ['forum', 'adidas', 'vintage', '80s', 'lifestyle'],
    },
    {
      name: "New Balance 327 Sea Salt Women's Lifestyle",
      slug: 'new-balance-327-sea-salt-womens',
      sku: 'NB-327-SEASALT',
      brandSlug: 'new-balance',
      categorySlug: 'lifestyle',
      gender: 'WOMEN',
      description: 'Flared midsole and asymmetrical trail-inspired lug wrap outsole merge retro 1970s running DNA with sleek contemporary design.',
      price: 26000,
      regularPrice: 30000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1588117260148-b47818741c74?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: true,
      colors: [
        { color: 'Sea Salt White', colorCode: '#f1f5f9', image: 'https://images.unsplash.com/photo-1588117260148-b47818741c74?q=80&w=800&fit=crop' },
        { color: 'Almond Beige', colorCode: '#d7ccc8', image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&fit=crop' },
      ],
      sizes: ['6', '6.5', '7', '7.5', '8'],
      tags: ['new-balance', '327', 'women', 'minimal', 'lifestyle'],
    },
    {
      name: 'Heritage Classic Court Athletic Trainer',
      slug: 'heritage-classic-court-athletic-trainer',
      sku: 'CRT-TRAINER-01',
      brandSlug: 'puma',
      categorySlug: 'lifestyle',
      gender: 'MEN',
      description: 'Clean minimalist silhouette featuring low-profile rubber outsoles and perforated leather sidewalls.',
      price: 21999,
      regularPrice: 25000,
      salePrice: null,
      saleStart: null,
      saleEnd: null,
      isSale: false,
      images: [
        'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&fit=crop',
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop',
      ],
      isFeatured: false,
      isNewDrop: false,
      colors: [
        { color: 'White / Navy', colorCode: '#1e3a8a', image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&fit=crop' },
        { color: 'Triple White', colorCode: '#ffffff', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&fit=crop' },
      ],
      sizes: ['8', '8.5', '9', '10', '10.5'],
      tags: ['trainer', 'minimalist', 'tennis', 'court', 'lifestyle'],
    },
  ];

  console.log(`📦 Seeding ${products.length} products across all categories with variants & sale pricing...`);

  for (const p of products) {
    const brandId = brandsMap[p.brandSlug] || brandsMap['nike'];
    const categoryId = categoriesMap[p.categorySlug] || categoriesMap['men'];

    const discount = p.regularPrice > p.price ? Math.round(((p.regularPrice - p.price) / p.regularPrice) * 100) : 0;

    const createdProduct = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        brandId,
        categoryId,
        gender: p.gender,
        description: p.description,
        price: p.price,
        regularPrice: p.regularPrice,
        salePrice: p.salePrice,
        saleStart: p.saleStart,
        saleEnd: p.saleEnd,
        originalPrice: p.regularPrice,
        discount,
        images: JSON.stringify(p.images),
        isFeatured: p.isFeatured,
        isNewArrival: p.isNewDrop,
        isSale: p.isSale,
        rating: 4.8,
        reviewCount: 24,
        tags: JSON.stringify(p.tags),
      },
    });

    // Create variants for each color and size combination
    const variantData = [];
    for (const c of p.colors) {
      for (const s of p.sizes) {
        variantData.push({
          productId: createdProduct.id,
          color: c.color,
          colorCode: c.colorCode,
          size: s,
          stock: Math.floor(Math.random() * 8) + 4,
          sku: `${p.sku}-${c.color.slice(0, 3).toUpperCase()}-${s}`,
          image: c.image,
        });
      }
    }

    await prisma.productVariant.createMany({ data: variantData });
  }

  console.log('✅ Created all products with color and size variants.');

  // 6. Create Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: 'SOLE10',
        discountType: 'PERCENTAGE',
        discountAmount: 10,
        minOrderAmount: 15000,
        maxDiscountAmount: 5000,
        isActive: true,
      },
      {
        code: 'WELCOME20',
        discountType: 'PERCENTAGE',
        discountAmount: 20,
        minOrderAmount: 25000,
        maxDiscountAmount: 10000,
        isActive: true,
      },
      {
        code: 'FLAT2000',
        discountType: 'FIXED',
        discountAmount: 2000,
        minOrderAmount: 20000,
        isActive: true,
      },
    ],
  });

  console.log('✅ Coupons created.');

  // 7. Create a sample Order
  const sampleProduct = await prisma.product.findFirst({
    where: { slug: 'air-jordan-1-retro-high-og-dark-mocha' },
    include: { variants: true },
  });

  if (sampleProduct && sampleProduct.variants.length > 0) {
    const variant = sampleProduct.variants[0];
    await prisma.order.create({
      data: {
        orderNumber: 'SA-2026-90412',
        userId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone || '+92 321 7654321',
        shippingAddress: JSON.stringify({
          fullName: 'Hassan Raza',
          phone: '+92 321 7654321',
          street: 'House #45, Block C, Gulberg III',
          city: 'Lahore',
          state: 'Punjab',
          postalCode: '54000',
          country: 'Pakistan',
        }),
        subtotal: sampleProduct.price,
        shipping: 250,
        discount: 0,
        total: sampleProduct.price + 250,
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        orderStatus: 'CONFIRMED',
        statusHistory: JSON.stringify([
          { status: 'PENDING', date: new Date().toISOString(), note: 'Order placed by customer' },
          { status: 'CONFIRMED', date: new Date().toISOString(), note: 'Order confirmed by Admin' },
        ]),
        items: {
          create: [
            {
              productId: sampleProduct.id,
              variantId: variant.id,
              productName: sampleProduct.name,
              brandName: 'Nike',
              price: sampleProduct.price,
              quantity: 1,
              size: variant.size,
              color: variant.color,
              image: variant.image || JSON.parse(sampleProduct.images)[0],
            },
          ],
        },
      },
    });
    console.log('✅ Sample order created SA-2026-90412');
  }

  // 8. Create a sample initial Support Conversation
  const conv = await prisma.supportConversation.create({
    data: {
      userId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      status: 'WAITING_AGENT',
      unreadByAdmin: true,
      unreadByCustomer: false,
      lastMessage: 'Hi, I need help selecting the right size for Yeezy 350.',
      lastMessageAt: new Date(),
      messages: {
        create: [
          {
            senderType: 'CUSTOMER',
            senderName: customer.name,
            senderId: customer.id,
            text: 'Hi, I need help selecting the right size for Yeezy 350.',
          },
        ],
      },
    },
  });

  console.log(`✅ Sample support conversation created: ${conv.id}`);
  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
