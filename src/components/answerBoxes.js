// Ordinul fiecărei căsuțe din răspuns, de la stânga la dreapta: ultima e mereu a unităților.
// 3 căsuțe → sute, zeci, unități; 2 → zeci, unități.
const PLACES = ['unit', 'ten', 'hundred', 'thousand']

export const placeOf = (index, count) => PLACES[count - 1 - index]
