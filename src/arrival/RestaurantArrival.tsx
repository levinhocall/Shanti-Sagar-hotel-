import { ArrivalFilm } from './ArrivalFilm'

export const ARRIVAL_ART = {
  src: '/images/arrival/paneer-tikka-1536.webp',
  srcSet: '/images/arrival/paneer-tikka-864.webp 864w, /images/arrival/paneer-tikka-1536.webp 1536w',
  width: 1536,
  height: 864,
}

export function RestaurantArrival() {
  return <ArrivalFilm shot={ARRIVAL_ART} headline="An Extraordinary Taste of Tradition." closingTarget="#home" concept />
}
