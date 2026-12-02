import type { DishItem, GalleryItem, ResponsiveImage } from '../types';

export const RESTAURANT_INFO = {
  name: 'Shanti Sagar Pure Veg',
  address: 'Maharishi Complex, Camp Road, Ulhasnagar, Thane 421005',
  phone: '+912512527778',
  phoneLabel: '+91 251 252 7778',
  phoneSource: 'https://www.onefivenine.com/india/Listing/Locality/restaurants/Thane/Ulhasnagar/Kurla-Camp-Road',
  zomato: 'https://www.zomato.com/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane',
  orderUrl: 'https://www.zomato.com/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane/order',
  district: 'https://www.district.in/dining/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane',
};

const image = (value: Omit<ResponsiveImage, 'src' | 'thumb' | 'card' | 'large'> & Partial<Pick<ResponsiveImage, 'src' | 'thumb' | 'card' | 'large'>>): ResponsiveImage => ({
  src: value.large ?? value.card ?? value.thumb ?? value.src!,
  thumb: value.thumb ?? value.card ?? value.large ?? value.src!,
  card: value.card ?? value.thumb ?? value.large ?? value.src!,
  large: value.large ?? value.card ?? value.thumb ?? value.src!,
  ...value,
});

export const MENU_ITEMS: DishItem[] = [
  {
    id: 'idli-sambar',
    name: 'Idli & sambar',
    category: 'South Indian',
    image: image({
      src: '/images/dosa.webp',
      thumb: '/images/dosa-480.webp',
      card: '/images/dosa-480.webp',
      large: '/images/dosa-900.webp',
      alt: 'Idli with sambar and coconut chutney',
      width: 900,
      height: 533,
    }),
    subtitle: 'Soft. Simple. Soulful.',
    description: 'An exploration of South Indian comfort, told through the soft steamed rice cakes, aromatic spiced lentil sambar, and fresh coconut chutney. A familiar combination of soft idli and fragrant sambar.',
    gallery: [
      { src: '/images/dosa-900.webp', alt: 'Idli with sambar and coconut chutney' },
      { src: '/images/feast-900.webp', alt: 'A vegetarian spread of curries, rice and breads' },
    ],
  },
  {
    id: 'masala-dosa',
    name: 'Masala dosa',
    category: 'South Indian',
    image: image({
      src: '/images/editorial/masala-dosa-900.webp',
      thumb: '/images/editorial/masala-dosa-480.webp',
      card: '/images/editorial/masala-dosa-480.webp',
      large: '/images/editorial/masala-dosa-900.webp',
      mobile: '/images/editorial/masala-dosa-480.webp',
      desktop: '/images/editorial/masala-dosa-1280.webp',
      alt: 'Golden dosa with sambar and chutneys',
      width: 900,
      height: 675,
    }),
    subtitle: 'Golden crispness with spiced potato warmth.',
    description: 'Thin, crispy crepe roasted on a hot flat-top seasoned cast iron tawa until bronzed and crisp, wrapped around gently spiced turmeric potato masala, served with aromatic piping hot sambar.',
    gallery: [
      { src: '/images/editorial/masala-dosa-900.webp', alt: 'Golden masala dosa with sambar and chutneys' },
      { src: '/images/masala-dosa-concept.webp', alt: 'Concept image of a golden masala dosa', conceptOnly: true },
      { src: '/images/feast-900.webp', alt: 'A vegetarian spread of curries, rice and breads' },
    ],
  },
  {
    id: 'paneer-curry',
    name: 'Paneer curry',
    category: 'North Indian',
    image: image({
      src: '/images/paneer.webp',
      thumb: '/images/paneer-480.webp',
      card: '/images/paneer-480.webp',
      large: '/images/paneer-900.webp',
      alt: 'Paneer curry with flatbread',
      width: 600,
      height: 900,
    }),
    subtitle: 'Rich colour. Quiet indulgence.',
    description: 'Tender cottage cheese cubes simmered in a luscious tomato and cashew silk gravy, infused with roasted kasuri methi and fragrant whole spices. A celebrated staple of North Indian vegetarian dining.',
    gallery: [
      { src: '/images/paneer-900.webp', alt: 'Paneer curry with flatbread' },
      { src: '/images/v4/paneer-960.webp', alt: 'Concept image of paneer curry in a dark bowl', conceptOnly: true },
      { src: '/images/feast-900.webp', alt: 'A vegetarian spread of curries, rice and breads' },
    ],
  },
  {
    id: 'vegetable-biryani',
    name: 'Vegetable biryani',
    category: 'Rice & More',
    image: image({
      src: '/images/biryani.webp',
      thumb: '/images/biryani-480.webp',
      card: '/images/biryani-480.webp',
      large: '/images/biryani-900.webp',
      alt: 'Vegetable biryani with saffron rice',
      width: 900,
      height: 600,
    }),
    subtitle: 'Layers of fragrance worth lingering over.',
    description: 'Long-grain aged basmati rice layered with garden-fresh vegetables, saffron-infused milk, caramelized onions, and whole warm spices, slow-steamed under sealed dum to lock in every aromatic layer.',
    gallery: [
      { src: '/images/biryani-900.webp', alt: 'Vegetable biryani with saffron rice' },
      { src: '/images/feast-900.webp', alt: 'A vegetarian spread of curries, rice and breads' },
    ],
  },
  {
    id: 'royal-thali',
    name: 'Vegetarian thali',
    category: 'Specialties',
    image: image({
      src: '/images/feast.webp',
      thumb: '/images/feast-480.webp',
      card: '/images/editorial/vegetarian-thali-480.webp',
      large: '/images/editorial/vegetarian-thali-900.webp',
      mobile: '/images/editorial/vegetarian-thali-480.webp',
      desktop: '/images/editorial/vegetarian-thali-900.webp',
      alt: 'Vegetarian thali with rice and assorted sides',
      width: 900,
      height: 817,
    }),
    subtitle: 'The full spectrum of pure vegetarian abundance.',
    description: 'A curated multi-course culinary journey across regional vegetarian traditions: seasonal curries, dal tadka, hot rotis, fragrant rice, crisp papad, raita, and handcrafted sweet concluding bite.',
    gallery: [
      { src: '/images/editorial/vegetarian-thali-900.webp', alt: 'Vegetarian thali with rice and assorted sides' },
      { src: '/images/feast-900.webp', alt: 'A vegetarian spread of curries, rice and breads' },
      { src: '/images/paneer-900.webp', alt: 'Paneer curry with flatbread' },
      { src: '/images/dosa-900.webp', alt: 'Idli with sambar and coconut chutney' },
    ],
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'feast',
    image: image({
      src: '/images/feast.webp',
      thumb: '/images/feast-480.webp',
      card: '/images/feast-480.webp',
      large: '/images/feast-900.webp',
      alt: 'A vegetarian thali with curries and flatbread',
      width: 900,
      height: 600,
    }),
    title: 'The art of sharing',
    credit: 'Unsplash photo-1546833999-b9f581a1996d',
    caption: 'A vegetarian thali with curries and flatbread.',
  },
  {
    id: 'dosa',
    image: image({
      src: '/images/dosa.webp',
      thumb: '/images/dosa-480.webp',
      card: '/images/dosa-480.webp',
      large: '/images/dosa-900.webp',
      alt: 'Soft idli, sambar and chutney',
      width: 900,
      height: 533,
    }),
    title: 'Idli and chutney',
    credit: 'Unsplash photo-1630383249896-424e482df921',
    caption: 'Soft idli, sambar and chutney.',
  },
  {
    id: 'paneer',
    image: image({
      src: '/images/paneer.webp',
      thumb: '/images/paneer-480.webp',
      card: '/images/paneer-480.webp',
      large: '/images/paneer-900.webp',
      alt: 'Silken paneer curry with warm spices',
      width: 600,
      height: 900,
    }),
    title: 'Paneer and spice',
    credit: 'Unsplash photo-1631452180519-c014fe946bc7',
    caption: 'Silken gravies, fresh paneer, and the visual drama of North Indian comfort cuisine.',
  },
  {
    id: 'biryani',
    image: image({
      src: '/images/biryani.webp',
      thumb: '/images/biryani-480.webp',
      card: '/images/biryani-480.webp',
      large: '/images/biryani-900.webp',
      alt: 'A bowl of saffron vegetable biryani',
      width: 900,
      height: 600,
    }),
    title: 'A bowl of biryani',
    credit: 'Unsplash photo-1642821373181-696a54913e93',
    caption: 'Long fragrant grains of basmati infused with caramelized aromatics and warm spices.',
  },
  {
    id: 'north-indian-feast',
    image: image({
      src: '/images/v4/feast-600.webp',
      thumb: '/images/v4/feast-600.webp',
      card: '/images/v4/feast-600.webp',
      large: '/images/v4/feast-960.webp',
      alt: 'Concept image of a North Indian vegetarian spread',
      width: 960,
      height: 640,
    }),
    title: 'A feast in warm light',
    credit: 'AI-generated concept imagery',
    conceptOnly: true,
    caption: 'A concept image of a North Indian vegetarian spread with bowls of curry, rice and naan.',
  },
];

export const MAP_QUERY = 'Shanti Sagar Pure Veg, Maharishi Complex, Camp Road, Ulhasnagar';
export const MAP_SEARCH = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
export const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`;
