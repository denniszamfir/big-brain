// Unde se uită camera: pe piesele construite, nu pe toată casa (altfel, la început, casa pare mică).
// Calcul pur, pe numere, ca să poată fi testat fără three.js.
//
// Cutiile sunt { min: [x, y, z], max: [x, y, z] }, în coordonatele lumii (y în sus).

// Cât din raza casei complete se vede minim, ca primele piese să nu umple tot ecranul.
export const MIN_SHARE = 0.35

// Distanța camerei față de centru, în raze (aceeași ca la încadrarea casei complete).
export const DISTANCE_PER_RADIUS = 2.4

// Distanța camerei pentru o rază dată. DISTANCE_PER_RADIUS e gândit pentru înălțimea cadrului;
// pe o scenă mai îngustă decât înaltă (aspect < 1), lățimea e cea care contează, deci camera
// stă proporțional mai departe, ca modelul să nu iasă prin laterale când se rotește.
export function cameraDistance(radius, aspect = 1) {
  return (radius * DISTANCE_PER_RADIUS) / Math.min(1, aspect)
}

const center = (box) => box.min.map((v, i) => (v + box.max[i]) / 2)
const radius = (box) => Math.hypot(...box.max.map((v, i) => v - box.min[i])) / 2

// visible: cutia pieselor vizibile (sau null dacă nu e nimic construit); full: cutia casei complete.
// Întoarce { center, radius }: punctul spre care privește camera și raza care trebuie să încapă.
export function frameFor(visible, full, minShare = MIN_SHARE) {
  const minRadius = radius(full) * minShare
  if (!visible) {
    // Nimic construit: privim spre centrul terenului, de aproape.
    const [x, , z] = center(full)
    return { center: [x, full.min[1] + minRadius / 2, z], radius: minRadius }
  }
  return { center: center(visible), radius: Math.max(radius(visible), minRadius) }
}
