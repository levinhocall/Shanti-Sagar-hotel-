import type { DishItem, GalleryItem } from '../types';

export const RESTAURANT_INFO = {
  name: 'Shanti Sagar Pure Veg',
  address: 'Maharishi Complex, Camp Road, Ulhasnagar, Thane 421005',
  phone: '+919175216504',
  phoneLabel: '+91 91752 16504',
  phoneSource: 'https://magicpin.in/Ambernath/Kansai-Section/Restaurant/Shanti-Sagar-Pure-Veg/store/5ab60b',
  deliveryMenu: 'https://magicpin.in/Ambernath/Kansai-Section/Restaurant/Shanti-Sagar-Pure-Veg/store/5ab60b/delivery',
  zomato: 'https://www.zomato.com/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane',
  orderUrl: 'https://www.zomato.com/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane/order',
  district: 'https://www.district.in/dining/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane',
};

export const MENU_ITEMS: DishItem[] = [
  {
    id: 'idli-sambar', name: 'Idli & sambar', category: 'South Indian',
    image: '/images/dosa.webp',
    subtitle: 'A study in soft whites and bright accompaniments.',
    description: 'In this breakfast photograph, round idli sit in a crescent across a white plate. The little bowl of sambar and the contrasting chutneys give the composition its colour.',
    visual: { card: '/images/dosa-480.webp', large: '/images/dosa-900.webp', alt: 'White idli beside sambar, chutneys and a vada' },
    gallery: ['/images/dosa-900.webp', '/images/editorial/masala-dosa-900.webp'],
    detail: { x: 51, y: 69, label: 'Idli', note: 'The pale domes show the soft, open texture of steamed idli.' },
  },
  {
    id: 'masala-dosa', name: 'Masala dosa', category: 'South Indian',
    image: '/images/editorial/masala-dosa-900.webp',
    subtitle: 'The fine, golden edge of a dosa.',
    description: 'A long dosa stretches the full width of the plate. Light catches its crisp edges, while the small dishes of chutney and sambar offer a sense of scale.',
    visual: { card: '/images/editorial/masala-dosa-480.webp', large: '/images/editorial/masala-dosa-900.webp', alt: 'Golden dosa with sambar and chutneys' },
    gallery: ['/images/editorial/masala-dosa-900.webp', '/images/v4/dosa-960.webp'],
    detail: { x: 59, y: 51, label: 'Dosa', note: 'A mottled pattern of deep gold and brown marks the roasted surface.' },
  },
  {
    id: 'paneer-curry', name: 'Paneer curry', category: 'North Indian',
    image: '/images/paneer.webp',
    subtitle: 'Warm colour, a polished rim and a swirl of cream.',
    description: 'The photograph pairs a small metal serving pan with a rich orange curry. Its bright rim draws the eye toward the paneer at the centre.',
    visual: { card: '/images/paneer-480.webp', large: '/images/paneer-900.webp', alt: 'An orange paneer curry in a polished serving pan' },
    gallery: ['/images/paneer-900.webp', '/images/v4/paneer-960.webp'],
    detail: { x: 51, y: 64, label: 'Paneer', note: 'The cut faces of the paneer stand out against the sauce.' },
  },
  {
    id: 'vegetable-biryani', name: 'Vegetable biryani', category: 'Rice & More',
    image: '/images/biryani.webp',
    subtitle: 'A clay bowl piled high with golden rice.',
    description: 'Individual grains catch the light against a dark red cloth. A small side bowl and sprigs of green frame this representative rice dish.',
    visual: { card: '/images/biryani-480.webp', large: '/images/biryani-900.webp', alt: 'Golden rice served in an earthen bowl with a small side dish' },
    gallery: ['/images/biryani-900.webp', '/images/editorial/vegetarian-thali-900.webp'],
    detail: { x: 41, y: 62, label: 'Rice', note: 'Long, separate grains form layers of yellow and gold.' },
  },
  {
    id: 'royal-thali', name: 'Vegetarian thali', category: 'Specialties',
    image: '/images/editorial/vegetarian-thali-900.webp',
    subtitle: 'An entire table, gathered on a single plate.',
    description: 'A circle of small bowls surrounds the rice in this thali photograph. Each vessel introduces a different colour and texture to the arrangement.',
    visual: { card: '/images/editorial/vegetarian-thali-480.webp', large: '/images/editorial/vegetarian-thali-900.webp', alt: 'Vegetarian thali with rice and assorted sides' },
    gallery: ['/images/editorial/vegetarian-thali-900.webp', '/images/feast-900.webp'],
    detail: { x: 54, y: 54, label: 'Rice', note: 'The mound of white rice anchors the arrangement of bowls.' },
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'feast',
    src: '/images/feast.webp',
    title: 'The art of sharing',
    credit: 'Unsplash photo-1546833999-b9f581a1996d',
    caption: 'A vegetarian thali with curries and flatbread.'
  },
  {
    id: 'dosa',
    src: '/images/dosa.webp',
    title: 'Idli and chutney',
    credit: 'Unsplash photo-1630383249896-424e482df921',
    caption: 'Soft idli, sambar and chutney.'
  },
  {
    id: 'paneer',
    src: '/images/paneer.webp',
    title: 'Paneer and spice',
    credit: 'Unsplash photo-1631452180519-c014fe946bc7',
    caption: 'Silken gravies, fresh paneer, and the visual drama of North Indian comfort cuisine.'
  },
  {
    id: 'biryani',
    src: '/images/biryani.webp',
    title: 'A bowl of biryani',
    credit: 'Unsplash photo-1642821373181-696a54913e93',
    caption: 'Long fragrant grains of basmati infused with caramelized aromatics and warm spices.'
  },
  {
    id: 'north-indian-feast',
    src: '/images/v4/feast-600.webp',
    large: '/images/v4/feast-960.webp',
    title: 'A feast in warm light',
    credit: 'AI-generated concept imagery',
    conceptOnly: true,
    caption: 'A concept image of a North Indian vegetarian spread with bowls of curry, rice and naan.'
  },
  {
    id: 'paneer-tikka-concept',
    src: '/images/arrival/paneer-tikka-864.webp',
    large: '/images/arrival/paneer-tikka-1536.webp',
    title: 'Embers and paneer',
    credit: 'Original AI concept artwork',
    conceptOnly: true,
    caption: 'An AI food study of grilled paneer and vegetables, not a photo of a restaurant serving.'
  }
];

export const MAP_QUERY = 'Shanti Sagar Pure Veg, Maharishi Complex, Camp Road, Ulhasnagar';
export const MAP_SEARCH = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
export const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`;
