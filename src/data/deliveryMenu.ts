export const DELIVERY_SOURCE = 'https://magicpin.in/Ambernath/Kansai-Section/Restaurant/Shanti-Sagar-Pure-Veg/store/5ab60b/delivery'
export const DELIVERY_CHECKED = '2 December 2026'

export const DELIVERY_CATEGORIES = ['South Indian', 'Street food', 'Tandoor', 'Mains', 'Rice', 'Indo-Chinese', 'Breads', 'Dessert'] as const
export type DeliveryCategory = typeof DELIVERY_CATEGORIES[number]
export type DeliveryItem = { id: string; name: string; category: DeliveryCategory; price: number }

export const DELIVERY_MENU: readonly DeliveryItem[] = [
  { id: 'idli', name: 'Idli', category: 'South Indian', price: 72 },
  { id: 'idli-fry', name: 'Idli Fry', category: 'South Indian', price: 85 },
  { id: 'idli-wada', name: 'Idli Wada', category: 'South Indian', price: 85 },
  { id: 'masala-dosa', name: 'Masala Dosa', category: 'South Indian', price: 104 },
  { id: 'shanti-sagar-special-dosa', name: 'Shanti Sagar Special Dosa', category: 'South Indian', price: 215 },
  { id: 'butter-pav-bhaji', name: 'Butter Pav Bhaji', category: 'Street food', price: 130 },
  { id: 'khada-pav-bhaji', name: 'Khada Pav Bhaji', category: 'Street food', price: 143 },
  { id: 'paneer-tikka', name: 'Paneer Tikka', category: 'Tandoor', price: 234 },
  { id: 'mushroom-tikka', name: 'Mushroom Tikka', category: 'Tandoor', price: 247 },
  { id: 'paneer-butter-masala', name: 'Paneer Butter Masala', category: 'Mains', price: 208 },
  { id: 'veg-bhuna-masala', name: 'Veg Bhuna Masala', category: 'Mains', price: 286 },
  { id: 'dal-fry', name: 'Dal Fry', category: 'Mains', price: 130 },
  { id: 'veg-biryani', name: 'Veg Biryani', category: 'Rice', price: 195 },
  { id: 'dal-khichadi-tadka', name: 'Dal Khichadi Tadka', category: 'Rice', price: 208 },
  { id: 'veg-hakka-noodles', name: 'Veg Hakka Noodles', category: 'Indo-Chinese', price: 182 },
  { id: 'veg-manchurian', name: 'Veg Manchurian', category: 'Indo-Chinese', price: 182 },
  { id: 'butter-naan', name: 'Butter Naan', category: 'Breads', price: 46 },
  { id: 'kulfi-falooda', name: 'Kulfi Falooda', category: 'Dessert', price: 156 },
]
