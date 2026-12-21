import { useIsMobile } from '~/hooks/use-is-mobile'

/** Rayons de l'anneau et de son secteur survolé, légèrement plus épais. */
const DESKTOP_RADII = { inner: 155, outer: 185, activeInner: 152, activeOuter: 188 }

/**
 * Les mêmes proportions, exprimées relativement au rayon disponible (195 px dans le conteneur de
 * 400 px du bureau) : sur mobile le conteneur suit la largeur de l'écran et l'anneau avec lui.
 */
const MOBILE_RADII = { inner: '79.5%', outer: '94.9%', activeInner: '77.9%', activeOuter: '96.4%' }

export const useDonutRadii = () => (useIsMobile() ? MOBILE_RADII : DESKTOP_RADII)
