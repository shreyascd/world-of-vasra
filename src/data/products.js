export const products = [
  {
    id: 1, title: 'Classic White Tee', slug: 'classic-white-tee',
    description: 'A timeless essential crafted from premium Egyptian cotton. The perfect foundation for any wardrobe, featuring a relaxed fit and impeccable finishing.',
    price: 29.99, salePrice: null, category: 'Men', categoryId: 1,
    sizes: ['S', 'M', 'L', 'XL'], colors: ['#FFFFFF', '#080808', '#C9A441'],
    stock: 42, sku: 'VAS-MT-001', rating: 4.5, reviewCount: 28,
    images: ['https://placehold.co/400x530/141414/C9A441?text=White+Tee'],
    tags: ['basics', 'cotton', 'bestseller'], featured: true
  },
  {
    id: 2, title: 'Denim Jacket', slug: 'denim-jacket',
    description: 'Rugged yet refined. This heavyweight denim jacket is washed to perfection with antique brass hardware and a tailored silhouette that elevates any outfit.',
    price: 89.99, salePrice: 79.99, category: 'Men', categoryId: 1,
    sizes: ['S', 'M', 'L'], colors: ['#2C3E6B', '#080808'],
    stock: 18, sku: 'VAS-MJ-002', rating: 4.8, reviewCount: 45,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Denim+Jacket'],
    tags: ['outerwear', 'denim', 'trending'], featured: true
  },
  {
    id: 3, title: 'Summer Dress', slug: 'summer-dress',
    description: 'Effortless elegance in breathable linen. This flowing midi dress moves with you, featuring delicate gold-tone buttons and a flattering A-line cut.',
    price: 59.99, salePrice: 49.99, category: 'Women', categoryId: 2,
    sizes: ['XS', 'S', 'M', 'L'], colors: ['#E8D5B7', '#D4524A', '#080808'],
    stock: 3, sku: 'VAS-WD-003', rating: 4.7, reviewCount: 32,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Summer+Dress'],
    tags: ['dresses', 'linen', 'sale'], featured: true
  },
  {
    id: 4, title: 'Silk Blouse', slug: 'silk-blouse',
    description: 'Pure mulberry silk with a subtle sheen. This relaxed-fit blouse drapes beautifully, featuring mother-of-pearl buttons and French seam finishing.',
    price: 79.99, salePrice: null, category: 'Women', categoryId: 2,
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['#F5E6D3', '#C9A441', '#2C1810'],
    stock: 24, sku: 'VAS-WB-004', rating: 4.6, reviewCount: 19,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Silk+Blouse'],
    tags: ['blouses', 'silk', 'premium'], featured: false
  },
  {
    id: 5, title: 'Tailored Chinos', slug: 'tailored-chinos',
    description: 'Precision-cut from brushed cotton twill. A modern slim fit with just enough stretch for all-day comfort. The perfect bridge between casual and formal.',
    price: 54.99, salePrice: null, category: 'Men', categoryId: 1,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['#3B3024', '#141414', '#D4C3A5'],
    stock: 35, sku: 'VAS-MP-005', rating: 4.4, reviewCount: 22,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Chinos'],
    tags: ['pants', 'cotton', 'smart-casual'], featured: false
  },
  {
    id: 6, title: 'Cashmere Sweater', slug: 'cashmere-sweater',
    description: 'Mongolian cashmere knitted to cloud-like softness. A crew-neck essential that pairs with everything from denim to tailored trousers.',
    price: 129.99, salePrice: 99.99, category: 'Men', categoryId: 1,
    sizes: ['M', 'L', 'XL'], colors: ['#2C2C2C', '#8B7355', '#EEEEEE'],
    stock: 12, sku: 'VAS-MS-006', rating: 4.9, reviewCount: 67,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Cashmere'],
    tags: ['knitwear', 'cashmere', 'premium', 'bestseller'], featured: true
  },
  {
    id: 7, title: 'Leather Belt', slug: 'leather-belt',
    description: 'Full-grain Italian leather with a hand-polished brass buckle. Aged to develop a rich patina over time — a belt that tells your story.',
    price: 39.99, salePrice: null, category: 'Accessories', categoryId: 3,
    sizes: ['S', 'M', 'L'], colors: ['#3B2518', '#080808'],
    stock: 56, sku: 'VAS-AB-007', rating: 4.3, reviewCount: 14,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Belt'],
    tags: ['accessories', 'leather', 'essentials'], featured: false
  },
  {
    id: 8, title: 'Wrap Skirt', slug: 'wrap-skirt',
    description: 'Flowing viscose with a hand-painted print exclusive to Vasra. The adjustable wrap tie ensures a perfect fit, while the midi length keeps things elegant.',
    price: 44.99, salePrice: null, category: 'Women', categoryId: 2,
    sizes: ['XS', 'S', 'M', 'L'], colors: ['#C9A441', '#8B4513'],
    stock: 20, sku: 'VAS-WS-008', rating: 4.5, reviewCount: 11,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Wrap+Skirt'],
    tags: ['skirts', 'prints', 'new'], featured: false
  },
  {
    id: 9, title: 'Oversized Hoodie', slug: 'oversized-hoodie',
    description: 'Heavyweight 400GSM French terry with a brushed interior. The oversized silhouette and dropped shoulders make this the ultimate comfort piece.',
    price: 64.99, salePrice: null, category: 'Men', categoryId: 1,
    sizes: ['M', 'L', 'XL', 'XXL'], colors: ['#080808', '#2C2C2C', '#3B3024'],
    stock: 30, sku: 'VAS-MH-009', rating: 4.7, reviewCount: 38,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Hoodie'],
    tags: ['hoodies', 'streetwear', 'comfort'], featured: false
  },
  {
    id: 10, title: 'Linen Blazer', slug: 'linen-blazer',
    description: 'Unstructured Italian linen with a naturally lived-in texture. Half-lined for breathability with working buttonholes and patch pockets.',
    price: 149.99, salePrice: 119.99, category: 'Men', categoryId: 1,
    sizes: ['S', 'M', 'L', 'XL'], colors: ['#D4C3A5', '#2C2C2C'],
    stock: 8, sku: 'VAS-MB-010', rating: 4.8, reviewCount: 25,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Blazer'],
    tags: ['blazers', 'linen', 'premium', 'sale'], featured: true
  },
  {
    id: 11, title: 'Gold Chain Necklace', slug: 'gold-chain-necklace',
    description: '18k gold-plated stainless steel with a minimalist figaro chain. Tarnish-resistant and waterproof — luxury that lasts.',
    price: 34.99, salePrice: null, category: 'Accessories', categoryId: 3,
    sizes: ['One Size'], colors: ['#C9A441'],
    stock: 45, sku: 'VAS-AN-011', rating: 4.6, reviewCount: 31,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Necklace'],
    tags: ['accessories', 'jewelry', 'gold'], featured: false
  },
  {
    id: 12, title: 'Pleated Trousers', slug: 'pleated-trousers',
    description: 'Wide-leg pleated trousers in fluid crepe. A sophisticated silhouette with a high waist and invisible side zip for a clean finish.',
    price: 69.99, salePrice: null, category: 'Women', categoryId: 2,
    sizes: ['XS', 'S', 'M', 'L'], colors: ['#080808', '#D4C3A5'],
    stock: 15, sku: 'VAS-WT-012', rating: 4.4, reviewCount: 16,
    images: ['https://placehold.co/400x530/141414/C9A441?text=Trousers'],
    tags: ['pants', 'formal', 'elegant'], featured: false
  }
];

export const getProductBySlug = (slug) => products.find(p => p.slug === slug);
export const getProductById = (id) => products.find(p => p.id === id);
export const getFeaturedProducts = () => products.filter(p => p.featured);
export const getProductsByCategory = (cat) => products.filter(p => p.category === cat);
