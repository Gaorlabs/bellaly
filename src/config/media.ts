/**
 * Registro centralizado de fotografías de la boutique.
 * Todas las imágenes del sitio se controlan desde este único archivo
 * para que puedas reemplazarlas por tus fotografías de estudio o CDN
 * sin tocar los componentes.
 *
 * Proporción recomendada para productos: 2:3 (ej. 1000x1500 px).
 */
export const MEDIA_ASSETS = {
  heroCampaign: '/src/assets/images/hero_valera_campaign_1796051894610.jpg',
  categoryMaquillaje: '/src/assets/images/cat_maquillaje_editorial_1796051894753.jpg',
  categoryMujer: '/src/assets/images/cat_mujer_editorial_1796051894648.jpg',
  categoryHombre: '/src/assets/images/cat_hombre_editorial_1796051896894.jpg',
  perfumeHombre: '/src/assets/images/prod_perfume_hombre_1796054122564.jpg',
  studioMakeupClose: '/src/assets/images/prod_makeup_lip_velvet_1796051896218.jpg',
  offerBanner: '/src/assets/images/banner_offer_editorial_1796051897175.jpg',
} as const;

export const SOCIAL_GALLERY = [
  {
    id: 'ig-1',
    platform: 'Instagram',
    caption: 'Labial Velvet Mate en tono Ciruela Lima · BELLALY',
    image: MEDIA_ASSETS.studioMakeupClose,
    focusClass: 'object-center',
  },
  {
    id: 'ig-2',
    platform: 'TikTok',
    caption: 'Perfumería masculina de autor: Cedro, Ámbar y Oud Nocturno',
    image: MEDIA_ASSETS.perfumeHombre,
    focusClass: 'object-center',
  },
  {
    id: 'ig-3',
    platform: 'Instagram',
    caption: 'Cartera estructurada + reloj dorado · Miraflores',
    image: MEDIA_ASSETS.categoryMujer,
    focusClass: 'object-right',
  },
  {
    id: 'ig-4',
    platform: 'TikTok',
    caption: 'Rutina luminosa en 3 pasos con Base Sérum SPF 25',
    image: MEDIA_ASSETS.categoryMaquillaje,
    focusClass: 'object-center',
  },
] as const;
