import { MEDIA_ASSETS } from '../config/media';
import type { Product, ReviewItem } from '../types/store';

/**
 * Catálogo inicial de 27 productos de BELLALY Perú:
 * - 11 productos de Hombre (perfumes, billeteras, relojes, cinturones, accesorios)
 * - 6 productos de Mujer (carteras, billeteras, relojes, accesorios)
 * - 10 productos de Maquillaje (rostro, labios, ojos, brochas)
 *
 * Todas las imágenes provienen de src/config/media.ts para facilitar
 * el reemplazo desde un único lugar.
 */
const RAW_INITIAL_PRODUCTS: Product[] = [
  // =========================================================================
  // MAQUILLAJE — 10 PRODUCTOS (PRODUCTO ESTRELLA)
  // =========================================================================
  {
    id: 'maq-01',
    slug: 'labial-velvet-mate-hidratante',
    nombre: 'Labial Velvet Mate Hidratante',
    marca: 'Bruma Beauty',
    categoria: 'maquillaje',
    subcategoria: 'labios',
    precio: 69,
    precioAnterior: 85,
    imagenes: [
      {
        url: MEDIA_ASSETS.studioMakeupClose,
        alt: 'Labial Velvet Mate Hidratante en tono palo rosa sobre piedra travertino',
        focusClass: 'object-left',
      },
      {
        url: MEDIA_ASSETS.categoryMaquillaje,
        alt: 'Colección de labiales mate aterciopelados Bruma Beauty',
        focusClass: 'object-left-bottom',
      },
    ],
    variantes: [
      { id: 'v-maq01-1', nombre: 'Ciruela Lima', hex: '#6B2D3E', stock: 14, tonoPiel: 'profundo' },
      { id: 'v-maq01-2', nombre: 'Rosa Palo', hex: '#B97A75', stock: 18, tonoPiel: 'claro' },
      { id: 'v-maq01-3', nombre: 'Canela Cálida', hex: '#9E5647', stock: 12, tonoPiel: 'medio' },
      { id: 'v-maq01-4', nombre: 'Vino Nocturno', hex: '#4B1D2A', stock: 9, tonoPiel: 'profundo' },
    ],
    stock: 53,
    descripcion:
      'Barra de acabado terciopelo con pigmento de alta cobertura desde la primera pasada. Enriquecida con manteca de karité y aceite de jojoba para mantener los labios cómodos hasta por 8 horas sin resecar.',
    materialesOIngredientes:
      'Manteca de karité orgánica, aceite de jojoba, vitamina E, ceras vegetales y pigmentos minerales. Libre de parabenos y no testeado en animales.',
    etiquetas: ['bestseller', 'oferta', 'vegano', 'labios'],
    esNovedad: true,
    esEstrella: true,
    rating: 4.9,
    reviewCount: 84,
    creadoEn: '2026-11-18',
  },
  {
    id: 'maq-02',
    slug: 'base-serum-luminosa-spf25',
    nombre: 'Base Sérum Luminosa SPF 25',
    marca: 'Kora Skin',
    categoria: 'maquillaje',
    subcategoria: 'rostro',
    precio: 139,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMaquillaje,
        alt: 'Base Sérum Luminosa SPF 25 en frasco de vidrio esmerilado con dosificador dorado',
        focusClass: 'object-center',
      },
      {
        url: MEDIA_ASSETS.studioMakeupClose,
        alt: 'Textura fluida luminosa de Base Sérum Kora Skin',
        focusClass: 'object-center',
      },
    ],
    variantes: [
      { id: 'v-maq02-1', nombre: '01 Porcelana Neutra', hex: '#EAD3BE', stock: 10, tonoPiel: 'claro' },
      { id: 'v-maq02-2', nombre: '02 Arena Cálida', hex: '#D8B494', stock: 16, tonoPiel: 'medio' },
      { id: 'v-maq02-3', nombre: '03 Miel Oliva', hex: '#BE926C', stock: 15, tonoPiel: 'oliva' },
      { id: 'v-maq02-4', nombre: '04 Canela Profunda', hex: '#8F6041', stock: 8, tonoPiel: 'profundo' },
    ],
    stock: 49,
    descripcion:
      'Base híbrida de cobertura modulable que unifica el tono con un brillo natural tipo segunda piel. Formulada para resistir la humedad costera de Lima sin oxidarse ni marcar líneas de expresión.',
    materialesOIngredientes:
      'Ácido hialurónico de bajo peso molecular, niacinamida 2 %, escualano vegetal, filtros minerales SPF 25. Fórmula no comedogénica de 30 ml.',
    etiquetas: ['estrella', 'piel-luminosa', 'spf'],
    esNovedad: true,
    esEstrella: true,
    rating: 4.9,
    reviewCount: 62,
    creadoEn: '2026-11-22',
  },
  {
    id: 'maq-03',
    slug: 'rubor-sedoso-compacto-pigmento-puro',
    nombre: 'Rubor Sedoso Compacto',
    marca: 'Bruma Beauty',
    categoria: 'maquillaje',
    subcategoria: 'rostro',
    precio: 89,
    precioAnterior: 109,
    imagenes: [
      {
        url: MEDIA_ASSETS.studioMakeupClose,
        alt: 'Rubor Sedoso Compacto en estuche negro mate sobre piedra natural',
        focusClass: 'object-right',
      },
      {
        url: MEDIA_ASSETS.categoryMaquillaje,
        alt: 'Detalle de tonos cálidos del Rubor Sedoso Compacto',
        focusClass: 'object-center',
      },
    ],
    variantes: [
      { id: 'v-maq03-1', nombre: 'Pétalo Suave', hex: '#D99B97', stock: 11, tonoPiel: 'claro' },
      { id: 'v-maq03-2', nombre: 'Terracota Sol', hex: '#B96B5E', stock: 14, tonoPiel: 'medio' },
      { id: 'v-maq03-3', nombre: 'Higo Ahumado', hex: '#8C4952', stock: 9, tonoPiel: 'oliva' },
    ],
    stock: 34,
    descripcion:
      'Polvo microfino prensado que se funde sin esfuerzo sobre piel desnuda o maquillada. Aporta un rubor saludable de acabado satinado sutil que se difumina sin parches.',
    materialesOIngredientes:
      'Talco purificado libre de asbesto, mica mineral, aceite de camelia y tocoferol. Estuche recargable con espejo interior (6 g).',
    etiquetas: ['oferta', 'rostro', 'satinado'],
    esEstrella: true,
    rating: 4.8,
    reviewCount: 41,
    creadoEn: '2026-10-30',
  },
  {
    id: 'maq-04',
    slug: 'set-brochas-profesionales-5-piezas',
    nombre: 'Set de 5 Brochas Esenciales',
    marca: 'Bellaly Studio',
    categoria: 'maquillaje',
    subcategoria: 'brochas',
    precio: 149,
    precioAnterior: 179,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMaquillaje,
        alt: 'Set de 5 brochas profesionales de mango negro mate y virola dorada',
        focusClass: 'object-right-bottom',
      },
      {
        url: MEDIA_ASSETS.offerBanner,
        alt: 'Brochas Bellaly Studio con cerdas ultrasuaves dispuestas sobre pizarra',
        focusClass: 'object-right-bottom',
      },
    ],
    variantes: [
      { id: 'v-maq04-1', nombre: 'Negro Mate / Oro Cepillado', hex: '#1E1D1C', stock: 16, tonoPiel: 'universal' },
      { id: 'v-maq04-2', nombre: 'Marfil / Champán', hex: '#DCD5C9', stock: 7, tonoPiel: 'universal' },
    ],
    stock: 23,
    descripcion:
      'Selección editorial de cinco herramientas clave: base líquida, polvo suelto, rubor angular, difuminado de ojos y precisión. Cerdas sintéticas veganas cortadas a mano para un difuminado impecable.',
    materialesOIngredientes:
      'Fibras sintéticas taklon de alta densidad, virola de aluminio anodizado y mango de madera certificada con acabado lacado suave.',
    etiquetas: ['oferta', 'brochas', 'vegano', 'regalo'],
    esNovedad: true,
    esEstrella: true,
    rating: 5.0,
    reviewCount: 53,
    creadoEn: '2026-11-20',
  },
  {
    id: 'maq-05',
    slug: 'tinta-labial-satinada-larga-duracion',
    nombre: 'Tinta Labial Satinada',
    marca: 'Lume Cosmetics',
    categoria: 'maquillaje',
    subcategoria: 'labios',
    precio: 58,
    imagenes: [
      {
        url: MEDIA_ASSETS.offerBanner,
        alt: 'Tinta labial satinada en tonos ciruela y rosa neutro sobre superficie oscura',
        focusClass: 'object-right',
      },
      {
        url: MEDIA_ASSETS.studioMakeupClose,
        alt: 'Acabado satinado modular de la tinta labial Lume Cosmetics',
        focusClass: 'object-left',
      },
    ],
    variantes: [
      { id: 'v-maq05-1', nombre: 'Frambuesa Lima', hex: '#9D344E', stock: 19, tonoPiel: 'medio' },
      { id: 'v-maq05-2', nombre: 'Nude Almendra', hex: '#BA8775', stock: 22, tonoPiel: 'claro' },
      { id: 'v-maq05-3', nombre: 'Cereza Oscura', hex: '#5D1E2E', stock: 13, tonoPiel: 'profundo' },
    ],
    stock: 54,
    descripcion:
      'Fórmula acuosa en gel que tiñe suavemente los labios dejando un brillo ligero que no se transfiere al vaso. Ideal para el uso diario y retoques rápidos desde la cartera.',
    materialesOIngredientes:
      'Agua purificada, glicerina vegetal, extracto de rosa mosqueta, pantenol y pigmentos cosméticos aprobados. Contenido neto 4.5 ml.',
    etiquetas: ['labios', 'larga-duracion'],
    esNovedad: true,
    esEstrella: true,
    rating: 4.7,
    reviewCount: 37,
    creadoEn: '2026-11-12',
  },
  {
    id: 'maq-06',
    slug: 'corrector-crema-alta-cobertura',
    nombre: 'Corrector Crema Alta Cobertura',
    marca: 'Kora Skin',
    categoria: 'maquillaje',
    subcategoria: 'rostro',
    precio: 74,
    imagenes: [
      {
        url: MEDIA_ASSETS.studioMakeupClose,
        alt: 'Corrector fluido cremoso de alta cobertura Kora Skin',
        focusClass: 'object-center',
      },
      {
        url: MEDIA_ASSETS.categoryMaquillaje,
        alt: 'Detalle de tonos neutralizadores para ojeras e imperfecciones',
        focusClass: 'object-top',
      },
    ],
    variantes: [
      { id: 'v-maq06-1', nombre: '10 Marfil', hex: '#EFD8C3', stock: 12, tonoPiel: 'claro' },
      { id: 'v-maq06-2', nombre: '20 Beige Dorado', hex: '#D6AE88', stock: 18, tonoPiel: 'medio' },
      { id: 'v-maq06-3', nombre: '30 Trigo Oliva', hex: '#B98C64', stock: 15, tonoPiel: 'oliva' },
      { id: 'v-maq06-4', nombre: '40 Cacao Suave', hex: '#86583B', stock: 9, tonoPiel: 'profundo' },
    ],
    stock: 54,
    descripcion:
      'Neutraliza ojeras e ilumina el contorno de ojos con textura elástica que no se acumula en pliegues. Aplicador biselado de precisión.',
    materialesOIngredientes:
      'Cafeína descongestionante, péptidos hidratantes, ácido hialurónico y pigmentos tratados con aminoácidos (7 ml).',
    etiquetas: ['rostro', 'ojeras', 'estrella'],
    esEstrella: true,
    rating: 4.8,
    reviewCount: 49,
    creadoEn: '2026-10-25',
  },
  {
    id: 'maq-07',
    slug: 'paleta-sombras-neutros-de-lima',
    nombre: 'Paleta de Sombras Neutros de Lima',
    marca: 'Bruma Beauty',
    categoria: 'maquillaje',
    subcategoria: 'ojos',
    precio: 128,
    precioAnterior: 155,
    imagenes: [
      {
        url: MEDIA_ASSETS.studioMakeupClose,
        alt: 'Paleta de sombras en tonos neutros cálidos y ahumados Bruma Beauty',
        focusClass: 'object-right-bottom',
      },
      {
        url: MEDIA_ASSETS.offerBanner,
        alt: 'Estuche minimalista negro mate de la paleta Neutros de Lima',
        focusClass: 'object-right',
      },
    ],
    variantes: [
      { id: 'v-maq07-1', nombre: 'Edición Arena & Cacao (9 tonos)', hex: '#8B6654', stock: 15, tonoPiel: 'medio' },
      { id: 'v-maq07-2', nombre: 'Edición Malva & Grafito (9 tonos)', hex: '#6E505C', stock: 11, tonoPiel: 'oliva' },
    ],
    stock: 26,
    descripcion:
      'Nueve sombras esenciales entre mates cremosos y satinados metálicos sutiles pensadas para pasar de la oficina a una cena nocturna con la misma paleta.',
    materialesOIngredientes:
      'Pigmentos micronizados, escualano vegetal, vitamina E. Fórmula libre de fragancia y dermatológicamente probada.',
    etiquetas: ['oferta', 'ojos', 'paleta'],
    esNovedad: true,
    esEstrella: true,
    rating: 4.9,
    reviewCount: 33,
    creadoEn: '2026-11-16',
  },
  {
    id: 'maq-08',
    slug: 'mascara-pestanas-volumen-panoramico',
    nombre: 'Máscara Volumen Panorámico',
    marca: 'Lume Cosmetics',
    categoria: 'maquillaje',
    subcategoria: 'ojos',
    precio: 64,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMaquillaje,
        alt: 'Máscara de pestañas negra intensa Lume Cosmetics',
        focusClass: 'object-left-top',
      },
    ],
    variantes: [
      { id: 'v-maq08-1', nombre: 'Negro Carbón', hex: '#141414', stock: 24, tonoPiel: 'universal' },
      { id: 'v-maq08-2', nombre: 'Expreso Oscuro', hex: '#3B2820', stock: 14, tonoPiel: 'universal' },
    ],
    stock: 38,
    descripcion:
      'Cepillo de silicona curva que eleva y separa cada pestaña sin grumos. Resistente a la humedad y fácil de retirar con agua tibia o desmaquillante bifásico.',
    materialesOIngredientes:
      'Cera de carnauba, aceite de ricino, pantenol B5 y pigmentos negros de óxido de hierro. Oftalmológicamente testada (10 ml).',
    etiquetas: ['ojos', 'diario'],
    rating: 4.7,
    reviewCount: 28,
    creadoEn: '2026-10-18',
  },
  {
    id: 'maq-09',
    slug: 'aceite-labial-brillo-nutritivo',
    nombre: 'Aceite Labial Brillo Nutritivo',
    marca: 'Lume Cosmetics',
    categoria: 'maquillaje',
    subcategoria: 'labios',
    precio: 55,
    imagenes: [
      {
        url: MEDIA_ASSETS.studioMakeupClose,
        alt: 'Aceite labial hidratante con toque traslúcido de color',
        focusClass: 'object-left-bottom',
      },
    ],
    variantes: [
      { id: 'v-maq09-1', nombre: 'Miel Cristal', hex: '#E6C29F', stock: 21, tonoPiel: 'claro' },
      { id: 'v-maq09-2', nombre: 'Mora Traslúcida', hex: '#7D354A', stock: 17, tonoPiel: 'profundo' },
      { id: 'v-maq09-3', nombre: 'Coral Suave', hex: '#D47B6A', stock: 15, tonoPiel: 'oliva' },
    ],
    stock: 53,
    descripcion:
      'Tratamiento labial con brillo espejo no pegajoso y un velo translúcido de color. Repara labios resecos al instante.',
    materialesOIngredientes:
      'Aceite de maracuyá peruano, aceite de almendras dulces, vitamina E y ácido hialurónico en microesferas.',
    etiquetas: ['labios', 'hidratacion'],
    esNovedad: true,
    esEstrella: true,
    rating: 4.9,
    reviewCount: 44,
    creadoEn: '2026-11-24',
  },
  {
    id: 'maq-10',
    slug: 'polvo-translucido-efecto-seda',
    nombre: 'Polvo Translúcido Efecto Seda',
    marca: 'Kora Skin',
    categoria: 'maquillaje',
    subcategoria: 'rostro',
    precio: 94,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMaquillaje,
        alt: 'Polvo suelto translúcido matificante efecto seda Kora Skin',
        focusClass: 'object-right-top',
      },
    ],
    variantes: [
      { id: 'v-maq10-1', nombre: 'Translúcido Universal', hex: '#F2E7DC', stock: 19, tonoPiel: 'claro' },
      { id: 'v-maq10-2', nombre: 'Banana Suave', hex: '#E7CFA5', stock: 14, tonoPiel: 'oliva' },
    ],
    stock: 33,
    descripcion:
      'Sella la base y difumina poros sin efecto acartonado ni reflejo blanco en fotografías. Acabado mate natural durante toda la jornada.',
    materialesOIngredientes:
      'Sílice esférica de origen mineral, almidón de arroz y extracto de té verde. Sin talco ni fragancias añadidas (12 g).',
    etiquetas: ['rostro', 'sin-flashback'],
    rating: 4.8,
    reviewCount: 31,
    creadoEn: '2026-10-14',
  },

  // =========================================================================
  // MUJER — 6 PRODUCTOS (CARTERAS, BILLETERAS, RELOJES, ACCESORIOS)
  // =========================================================================
  {
    id: 'muj-01',
    slug: 'cartera-estructurada-solapa-piel',
    nombre: 'Cartera Estructurada Solapa Piel',
    marca: 'Maison Vela',
    categoria: 'mujer',
    subcategoria: 'carteras',
    precio: 349,
    precioAnterior: 410,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMujer,
        alt: 'Cartera estructurada negra mate con asa superior y herrajes dorados sobre travertino',
        focusClass: 'object-right',
      },
      {
        url: MEDIA_ASSETS.offerBanner,
        alt: 'Vista editorial de cartera de cuero negro Maison Vela',
        focusClass: 'object-right-top',
      },
    ],
    variantes: [
      { id: 'v-muj01-1', nombre: 'Negro Ónix', hex: '#1B1A19', stock: 7 },
      { id: 'v-muj01-2', nombre: 'Burdeos Profundo', hex: '#5D2332', stock: 5 },
      { id: 'v-muj01-3', nombre: 'Arena Piedra', hex: '#C8B9A6', stock: 4 },
    ],
    stock: 16,
    descripcion:
      'Silueta arquitectónica con asa superior rígida y correa desmontable para llevar al hombro o cruzada. Interior forrado en gamuza suave con bolsillo con cierre y tarjetero.',
    materialesOIngredientes:
      'Cuero vacuno curtido vegetal de grano fino, herrajes de latón cepillado con baño dorado resistente y forro interior de microfibra aterciopelada. Medidas: 23 × 17 × 9 cm.',
    etiquetas: ['oferta', 'cuero', 'editorial'],
    esNovedad: true,
    rating: 5.0,
    reviewCount: 29,
    creadoEn: '2026-11-21',
  },
  {
    id: 'muj-02',
    slug: 'tote-minimalista-cuero-suave',
    nombre: 'Tote Minimalista Cuero Suave',
    marca: 'Maison Vela',
    categoria: 'mujer',
    subcategoria: 'carteras',
    precio: 389,
    imagenes: [
      {
        url: MEDIA_ASSETS.offerBanner,
        alt: 'Bolso tote estructurado en cuero negro granulado para laptop y uso diario',
        focusClass: 'object-right-top',
      },
      {
        url: MEDIA_ASSETS.categoryMujer,
        alt: 'Detalle de costura limpia del Tote Minimalista Maison Vela',
        focusClass: 'object-center',
      },
    ],
    variantes: [
      { id: 'v-muj02-1', nombre: 'Negro Mate', hex: '#1A1918', stock: 9 },
      { id: 'v-muj02-2', nombre: 'Taupe Cálido', hex: '#9A8B7E', stock: 6 },
    ],
    stock: 15,
    descripcion:
      'Diseñada para acompañar tu rutina laboral y viajes cortos: alberga laptop de hasta 14 pulgadas manteniendo líneas limpias y peso ligero.',
    materialesOIngredientes:
      'Cuero granulado flexible de 1.4 mm, base reforzada con topes metálicos y cierre superior magnético oculto. Medidas: 36 × 28 × 13 cm.',
    etiquetas: ['oficina', 'cuero'],
    esNovedad: true,
    rating: 4.9,
    reviewCount: 22,
    creadoEn: '2026-11-15',
  },
  {
    id: 'muj-03',
    slug: 'billetera-continental-cierre-dorado',
    nombre: 'Billetera Slim Champán',
    marca: 'Bellaly Studio',
    categoria: 'mujer',
    subcategoria: 'billeteras',
    precio: 129,
    precioAnterior: 155,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMujer,
        alt: 'Billetera tarjetero slim en cuero color champán sobre piedra natural',
        focusClass: 'object-left',
      },
    ],
    variantes: [
      { id: 'v-muj03-1', nombre: 'Champán Piedra', hex: '#CBBCA8', stock: 14 },
      { id: 'v-muj03-2', nombre: 'Negro Clásico', hex: '#1D1C1B', stock: 16 },
      { id: 'v-muj03-3', nombre: 'Ciruela', hex: '#6B2D3E', stock: 8 },
    ],
    stock: 38,
    descripcion:
      'Formato delgado y funcional pensado para carteras medianas y pequeñas. Seis ranuras para tarjetas, compartimento central para billetes y broche discreto.',
    materialesOIngredientes:
      'Cuero vacuno texturizado resistente a rayaduras, bordes pintados a mano y forro textil con protección RFID.',
    etiquetas: ['oferta', 'billeteras', 'regalo'],
    rating: 4.8,
    reviewCount: 35,
    creadoEn: '2026-10-28',
  },
  {
    id: 'muj-04',
    slug: 'reloj-esfera-nacar-dorado',
    nombre: 'Reloj Esfera Nácar Dorado',
    marca: 'Atelier Lima',
    categoria: 'mujer',
    subcategoria: 'relojes',
    precio: 279,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMujer,
        alt: 'Reloj clásico de mujer con caja dorada fina y correa de cuero cacao',
        focusClass: 'object-left-bottom',
      },
      {
        url: MEDIA_ASSETS.offerBanner,
        alt: 'Reloj dorado de perfil delgado Atelier Lima sobre pizarra',
        focusClass: 'object-center',
      },
    ],
    variantes: [
      { id: 'v-muj04-1', nombre: 'Oro / Correa Cacao', hex: '#C29B59', stock: 9 },
      { id: 'v-muj04-2', nombre: 'Oro / Correa Negra', hex: '#262320', stock: 11 },
    ],
    stock: 20,
    descripcion:
      'Caja delgada de 32 mm con esfera en nácar marfil e índices minimalistas. Movimiento de cuarzo japonés de alta precisión y cristal mineral endurecido.',
    materialesOIngredientes:
      'Acero inoxidable 316L con baño PVD oro 18k, correa intercambiable de cuero legítimo, resistencia al agua 3 ATM. Garantía de 12 meses.',
    etiquetas: ['relojes', 'editorial'],
    esNovedad: true,
    rating: 4.9,
    reviewCount: 19,
    creadoEn: '2026-11-19',
  },
  {
    id: 'muj-05',
    slug: 'aretes-esculturales-bano-oro-18k',
    nombre: 'Aretes Esculturales Baño Oro 18k',
    marca: 'Atelier Lima',
    categoria: 'mujer',
    subcategoria: 'accesorios',
    precio: 98,
    imagenes: [
      {
        url: MEDIA_ASSETS.heroCampaign,
        alt: 'Aretes esculturales en oro cepillado lucidos en campaña editorial',
        focusClass: 'object-right-top',
      },
    ],
    variantes: [
      { id: 'v-muj05-1', nombre: 'Oro Cepillado', hex: '#C9A255', stock: 18 },
      { id: 'v-muj05-2', nombre: 'Plata Satinada', hex: '#C4C6C8', stock: 12 },
    ],
    stock: 30,
    descripcion:
      'Diseño orgánico de volumen ligero que enmarca el rostro sin generar peso en el lóbulo. Pieza versátil para elevar camisas blancas o vestidos de noche.',
    materialesOIngredientes:
      'Bronce hipoalergénico libre de níquel con triple baño de oro 18k y poste de plata 925. Incluye bolsa guardapolvo.',
    etiquetas: ['accesorios', 'hipoalergenico'],
    esNovedad: true,
    rating: 4.8,
    reviewCount: 27,
    creadoEn: '2026-11-10',
  },
  {
    id: 'muj-06',
    slug: 'panuelo-seda-estampado-editorial',
    nombre: 'Pañuelo de Seda Editorial',
    marca: 'Maison Vela',
    categoria: 'mujer',
    subcategoria: 'accesorios',
    precio: 115,
    precioAnterior: 138,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryMujer,
        alt: 'Pañuelo de seda natural en tonos neutros y burdeos para cuello o cartera',
        focusClass: 'object-top',
      },
    ],
    variantes: [
      { id: 'v-muj06-1', nombre: 'Marfil & Burdeos', hex: '#7D3B4B', stock: 10 },
      { id: 'v-muj06-2', nombre: 'Arena & Carbón', hex: '#4B4845', stock: 13 },
    ],
    stock: 23,
    descripcion:
      'Pañuelo cuadrado de 65 × 65 cm con caída fluida y bordes rolados. Ideal para llevar al cuello, en el cabello o anudado al asa de tu cartera.',
    materialesOIngredientes:
      '100 % seda morera twill de 14 momme. Lavado delicado en frío.',
    etiquetas: ['oferta', 'seda', 'regalo'],
    rating: 4.9,
    reviewCount: 16,
    creadoEn: '2026-10-20',
  },

  // =========================================================================
  // HOMBRE — 8 PRODUCTOS (BILLETERAS, RELOJES, CINTURONES, ACCESORIOS)
  // =========================================================================
  {
    id: 'hom-01',
    slug: 'billetera-bifold-cuero-graneado',
    nombre: 'Billetera Bifold Cuero Graneado',
    marca: 'Bellaly Studio',
    categoria: 'hombre',
    subcategoria: 'billeteras',
    precio: 135,
    precioAnterior: 165,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Billetera bifold de hombre en cuero marrón espresso con pespunte fino',
        focusClass: 'object-left-top',
      },
    ],
    variantes: [
      { id: 'v-hom01-1', nombre: 'Espresso', hex: '#4E372B', stock: 18 },
      { id: 'v-hom01-2', nombre: 'Negro Ónix', hex: '#1B1A19', stock: 22 },
      { id: 'v-hom01-3', nombre: 'Tabaco', hex: '#7B4E31', stock: 11 },
    ],
    stock: 51,
    descripcion:
      'Billetera clásica de perfil delgado confeccionada en cuero vacuno plena flor. Cuenta con ocho ranuras para tarjetas, doble división para billetes en soles y dólares, y costura encerada de alta resistencia.',
    materialesOIngredientes:
      '100 % cuero vacuno plena flor, forro textil con blindaje RFID y bordes bruñidos a mano. Medidas cerrada: 11 × 8.8 cm.',
    etiquetas: ['oferta', 'cuero', 'bestseller'],
    esNovedad: true,
    rating: 4.9,
    reviewCount: 47,
    creadoEn: '2026-11-17',
  },
  {
    id: 'hom-02',
    slug: 'tarjetero-slim-rfid-cuero',
    nombre: 'Tarjetero Slim RFID',
    marca: 'Bellaly Studio',
    categoria: 'hombre',
    subcategoria: 'billeteras',
    precio: 85,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Tarjetero ultradelgado de cuero legítimo con protección RFID',
        focusClass: 'object-left',
      },
    ],
    variantes: [
      { id: 'v-hom02-1', nombre: 'Negro Mate', hex: '#1C1B1A', stock: 25 },
      { id: 'v-hom02-2', nombre: 'Café Oscuro', hex: '#493227', stock: 16 },
    ],
    stock: 41,
    descripcion:
      'Minimalismo puro para el bolsillo delantero del pantalón o saco. Capacidad para 6 tarjetas y compartimento central para billetes doblados.',
    materialesOIngredientes:
      'Cuero vacuno liso teñido en tambor y lámina interna bloqueadora de lectura RFID. Medidas: 10 × 7.2 cm.',
    etiquetas: ['minimalista', 'rfid'],
    rating: 4.8,
    reviewCount: 31,
    creadoEn: '2026-10-29',
  },
  {
    id: 'hom-03',
    slug: 'reloj-minimalista-correa-piel',
    nombre: 'Reloj Minimalista Correa Piel',
    marca: 'Atelier Lima',
    categoria: 'hombre',
    subcategoria: 'relojes',
    precio: 299,
    precioAnterior: 350,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Reloj minimalista de hombre con esfera negra mate, caja acero cepillado y correa de cuero negro',
        focusClass: 'object-right',
      },
    ],
    variantes: [
      { id: 'v-hom03-1', nombre: 'Acero / Esfera Carbón', hex: '#28292B', stock: 10 },
      { id: 'v-hom03-2', nombre: 'Acero / Esfera Marfil', hex: '#DFDCD5', stock: 8 },
    ],
    stock: 18,
    descripcion:
      'Diseño limpio de 40 mm con fechador discreto a las 3 y cristal mineral con tratamiento antirreflejo. Acompaña tanto un terno formal como un look casual de fin de semana.',
    materialesOIngredientes:
      'Caja de acero inoxidable 316L cepillado, movimiento de cuarzo japonés Miyota, correa de cuero genuino con pasadores de cambio rápido. Resistencia 5 ATM.',
    etiquetas: ['oferta', 'relojes', 'bestseller'],
    esNovedad: true,
    rating: 4.9,
    reviewCount: 39,
    creadoEn: '2026-11-23',
  },
  {
    id: 'hom-04',
    slug: 'reloj-cronografo-esfera-carbon',
    nombre: 'Reloj Dorado Clásico 40 mm',
    marca: 'Atelier Lima',
    categoria: 'hombre',
    subcategoria: 'relojes',
    precio: 359,
    imagenes: [
      {
        url: MEDIA_ASSETS.offerBanner,
        alt: 'Reloj de pulsera metálico dorado con esfera oscura sobre pizarra',
        focusClass: 'object-center',
      },
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Detalle de caja y acabados de relojería Atelier Lima',
        focusClass: 'object-right-top',
      },
    ],
    variantes: [
      { id: 'v-hom04-1', nombre: 'Oro Cepillado / Esfera Cacao', hex: '#B9924E', stock: 7 },
      { id: 'v-hom04-2', nombre: 'Acero / Esfera Grafito', hex: '#5A5D61', stock: 9 },
    ],
    stock: 16,
    descripcion:
      'Presencia atemporal con brazalete articulado de eslabones sólidos y cierre desplegable invisible. Precisión japonesa y equilibrio perfecto en la muñeca.',
    materialesOIngredientes:
      'Acero inoxidable 316L, cristal zafiro sintético resistente a rayaduras, resistencia al agua 5 ATM. Incluye herramienta de ajuste.',
    etiquetas: ['relojes', 'edicion-limitada'],
    rating: 5.0,
    reviewCount: 18,
    creadoEn: '2026-11-05',
  },
  {
    id: 'hom-05',
    slug: 'cinturon-reversible-hebilla-satinada',
    nombre: 'Cinturón Reversible Hebilla Satinada',
    marca: 'Bellaly Studio',
    categoria: 'hombre',
    subcategoria: 'cinturones',
    precio: 145,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Cinturón de cuero negro mate con hebilla de acero cepillado',
        focusClass: 'object-right-bottom',
      },
    ],
    variantes: [
      { id: 'v-hom05-1', nombre: 'Negro / Espresso (Reversible)', hex: '#231F1D', stock: 19 },
      { id: 'v-hom05-2', nombre: 'Negro / Tabaco (Reversible)', hex: '#5C3B28', stock: 14 },
    ],
    stock: 33,
    descripcion:
      'Dos colores esenciales en una sola pieza gracias a su mecanismo giratorio de hebilla. Ancho versátil de 3.2 cm apto para pantalones de vestir y chinos.',
    materialesOIngredientes:
      'Cuero vacuno liso de doble faz, hebilla metálica de aleación sólida con acabado níquel satinado. Tallas regulables de 30 a 38.',
    etiquetas: ['cuero', 'versatil'],
    esNovedad: true,
    rating: 4.8,
    reviewCount: 26,
    creadoEn: '2026-11-11',
  },
  {
    id: 'hom-06',
    slug: 'cinturon-cuero-vestir-hebilla-oscura',
    nombre: 'Cinturón Cuero Vestir Clásico',
    marca: 'Maison Vela',
    categoria: 'hombre',
    subcategoria: 'cinturones',
    precio: 129,
    precioAnterior: 155,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Cinturón de vestir en cuero negro liso enrollado sobre piedra',
        focusClass: 'object-bottom',
      },
    ],
    variantes: [
      { id: 'v-hom06-1', nombre: 'Negro Satinado', hex: '#181818', stock: 15 },
      { id: 'v-hom06-2', nombre: 'Cacao Oscuro', hex: '#4B3226', stock: 12 },
    ],
    stock: 27,
    descripcion:
      'Cinturón formal de corte limpio con doble trabilla y acabado semimate que adquiere pátina natural con el uso.',
    materialesOIngredientes:
      'Cuero vacuno seleccionado de 3.5 mm de espesor y hebilla de acero inoxidable cepillado.',
    etiquetas: ['oferta', 'formal'],
    rating: 4.7,
    reviewCount: 15,
    creadoEn: '2026-10-16',
  },
  {
    id: 'hom-07',
    slug: 'lentes-de-sol-acetato-carey',
    nombre: 'Lentes de Sol Acetato Editorial',
    marca: 'Atelier Lima',
    categoria: 'hombre',
    subcategoria: 'accesorios',
    precio: 189,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Lentes de sol de marco arquitectónico en acetato oscuro y carey',
        focusClass: 'object-top',
      },
    ],
    variantes: [
      { id: 'v-hom07-1', nombre: 'Carey Oscuro', hex: '#543825', stock: 12 },
      { id: 'v-hom07-2', nombre: 'Negro Brillo', hex: '#141414', stock: 15 },
    ],
    stock: 27,
    descripcion:
      'Montura geométrica ligera en acetato pulido a mano con lunas polarizadas UV400 pensadas para el sol de la costa peruana.',
    materialesOIngredientes:
      'Acetato de celulosa italiano, bisagras metálicas de 5 barriles y lunas polarizadas categoría 3 con protección UV400. Incluye estuche rígido.',
    etiquetas: ['accesorios', 'uv400'],
    rating: 4.9,
    reviewCount: 21,
    creadoEn: '2026-11-02',
  },
  {
    id: 'hom-08',
    slug: 'pulsera-cuero-trenzado-acero',
    nombre: 'Pulsera Cuero Trenzado y Acero',
    marca: 'Bellaly Studio',
    categoria: 'hombre',
    subcategoria: 'accesorios',
    precio: 79,
    imagenes: [
      {
        url: MEDIA_ASSETS.categoryHombre,
        alt: 'Pulsera masculina en cuero trenzado negro y cierre magnético de acero',
        focusClass: 'object-center',
      },
    ],
    variantes: [
      { id: 'v-hom08-1', nombre: 'Negro / Acero Cepillado', hex: '#222120', stock: 24 },
      { id: 'v-hom08-2', nombre: 'Espresso / Acero Cepillado', hex: '#523A2C', stock: 17 },
    ],
    stock: 41,
    descripcion:
      'Accesorio sobrio de cierre magnético seguro, ideal para combinar junto a relojes de acero o correa de cuero.',
    materialesOIngredientes:
      'Cuero trenzado de 6 mm y broche magnético de acero inoxidable 316L resistente a la oxidación. Talla estándar 20 cm.',
    etiquetas: ['accesorios', 'regalo'],
    rating: 4.8,
    reviewCount: 24,
    creadoEn: '2026-10-22',
  },
  {
    id: 'hom-09',
    slug: 'perfume-cedro-ambar-eau-de-parfum',
    nombre: 'Eau de Parfum Cedro & Ámbar',
    marca: 'Bellaly Parfums',
    categoria: 'hombre',
    subcategoria: 'perfumes',
    precio: 249,
    precioAnterior: 289,
    imagenes: [
      {
        url: MEDIA_ASSETS.perfumeHombre,
        alt: 'Perfume masculino Eau de Parfum Cedro & Ámbar 100 ml en frasco de vidrio ahumado sobre piedra',
        focusClass: 'object-center',
      },
    ],
    variantes: [
      { id: 'v-hom09-1', nombre: '100 ml · Eau de Parfum', hex: '#4D3828', stock: 16 },
      { id: 'v-hom09-2', nombre: '50 ml · Viaje', hex: '#735740', stock: 12 },
    ],
    stock: 28,
    descripcion:
      'Fragancia amaderada cálida de larga fijación (8 a 10 horas). Abre con bergamota italiana y bayas de enebro, evoluciona hacia madera de cedro seco y cierra sobre un fondo envolvente de ámbar gris y cuero suave.',
    materialesOIngredientes:
      'Concentración Eau de Parfum al 18 %. Notas de salida: bergamota y enebro. Corazón: cedro del Atlas e incienso ligero. Fondo: ámbar cálido y almizcle limpio. Frasco de vidrio grueso con tapa magnética.',
    etiquetas: ['perfumes', 'oferta', 'bestseller', 'regalo'],
    esNovedad: true,
    rating: 5.0,
    reviewCount: 46,
    creadoEn: '2026-11-26',
  },
  {
    id: 'hom-10',
    slug: 'perfume-bergamota-vetiver-hombre',
    nombre: 'Eau de Parfum Bergamota & Vetiver',
    marca: 'Bellaly Parfums',
    categoria: 'hombre',
    subcategoria: 'perfumes',
    precio: 219,
    imagenes: [
      {
        url: MEDIA_ASSETS.perfumeHombre,
        alt: 'Perfume fresco elegante Bergamota & Vetiver para hombre sobre piedra natural',
        focusClass: 'object-top',
      },
    ],
    variantes: [
      { id: 'v-hom10-1', nombre: '100 ml · Fresco Cítrico', hex: '#6F7B68', stock: 19 },
      { id: 'v-hom10-2', nombre: '50 ml · Fresco Cítrico', hex: '#8F9B87', stock: 14 },
    ],
    stock: 33,
    descripcion:
      'Fresco, limpio y sofisticado para el clima de Lima y el día a día en oficina. Combina cítricos mediterráneos crujientes con vetiver terroso y un acorde sutil de pimienta blanca.',
    materialesOIngredientes:
      'Concentración Eau de Parfum al 16 %. Notas de salida: bergamota y toronja. Corazón: salvia y pimienta blanca. Fondo: vetiver de Haití y maderas claras.',
    etiquetas: ['perfumes', 'diario', 'fresco'],
    esNovedad: true,
    rating: 4.9,
    reviewCount: 31,
    creadoEn: '2026-11-24',
  },
  {
    id: 'hom-11',
    slug: 'perfume-oud-nocturno-extrait',
    nombre: 'Extrait Oud Nocturno',
    marca: 'Atelier Lima',
    categoria: 'hombre',
    subcategoria: 'perfumes',
    precio: 295,
    imagenes: [
      {
        url: MEDIA_ASSETS.perfumeHombre,
        alt: 'Perfume intenso Extrait Oud Nocturno en frasco oscuro sobre pizarra',
        focusClass: 'object-bottom',
      },
    ],
    variantes: [
      { id: 'v-hom11-1', nombre: '100 ml · Extrait Intenso', hex: '#231D1A', stock: 9 },
      { id: 'v-hom11-2', nombre: '50 ml · Extrait Intenso', hex: '#3E2F29', stock: 11 },
    ],
    stock: 20,
    descripcion:
      'Estela profunda y magnética pensada para noches y eventos especiales. Equilibra cardamomo especiado con madera de oud ahumada, vainilla seca y haba tonka.',
    materialesOIngredientes:
      'Concentración Extrait de Parfum al 22 %. Notas de salida: cardamomo negro y azafrán. Corazón: madera de oud y pachulí. Fondo: haba tonka, vainilla seca y sándalo.',
    etiquetas: ['perfumes', 'noche', 'edicion-limitada'],
    esNovedad: true,
    rating: 4.9,
    reviewCount: 25,
    creadoEn: '2026-11-25',
  },
];

export const INITIAL_PRODUCTS: Product[] = RAW_INITIAL_PRODUCTS.map((p) => {
  const isPrimicia = p.id === 'hom-11' || p.id === 'maq-01' || p.id === 'muj-01';
  const precioSocio = p.precioSocio ?? Math.max(Math.round(p.precio * 0.88), 10);
  return {
    ...p,
    precioSocio,
    esPrimicia: p.esPrimicia ?? isPrimicia,
  };
});

export const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    autor: 'Camila Mendoza',
    ciudad: 'El Tambo, Huancayo',
    productoComprado: 'Base Sérum Luminosa SPF 25 · 02 Arena Cálida',
    calificacion: 5,
    comentario:
      'Pedí desde el celular, pagué con Yape y pasé a recogerlo en Jr. Santa Isabel esa misma tarde. El tono 02 Arena Cálida queda súper natural y no reseca con el clima de Huancayo.',
    fecha: 'Noviembre 2026',
  },
  {
    id: 'rev-2',
    autor: 'Sebastián Paredes',
    ciudad: 'Huancayo Centro',
    productoComprado: 'Eau de Parfum Cedro & Ámbar · 100 ml',
    calificacion: 5,
    comentario:
      'La fijación del perfume Cedro & Ámbar me sorprendió, dura toda la jornada de oficina y el frasco llegó en una presentación impecable lista para regalo.',
    fecha: 'Noviembre 2026',
  },
  {
    id: 'rev-3',
    autor: 'Valeria Quispe',
    ciudad: 'Miraflores, Lima',
    productoComprado: 'Labial Velvet Mate · Ciruela Lima',
    calificacion: 5,
    comentario:
      'El tono Ciruela Lima es espectacular, súper elegante y no reseca nada. Mandé mi captura de Yape por WhatsApp y el envío a Lima llegó puntualísimo.',
    fecha: 'Octubre 2026',
  },
];

export const CATEGORY_META = {
  maquillaje: {
    title: 'Maquillaje',
    eyebrow: 'Colección Estrella',
    description:
      'Fórmulas luminosas, pigmentos de alta fidelidad y brochas de precisión calibradas para subtonos cálidos, neutros y oliva.',
    subcategories: [
      { id: 'rostro', label: 'Rostro' },
      { id: 'labios', label: 'Labios' },
      { id: 'ojos', label: 'Ojos' },
      { id: 'brochas', label: 'Brochas' },
    ],
  },
  mujer: {
    title: 'Mujer',
    eyebrow: 'Marroquinería y Accesorios',
    description:
      'Carteras estructuradas, billeteras de cuero, relojería delgada y piezas esculturales pensadas para acompañar cada jornada.',
    subcategories: [
      { id: 'carteras', label: 'Carteras' },
      { id: 'billeteras', label: 'Billeteras' },
      { id: 'relojes', label: 'Relojes' },
      { id: 'accesorios', label: 'Accesorios' },
    ],
  },
  hombre: {
    title: 'Hombre',
    eyebrow: 'Perfumería, Cuero y Relojería',
    description:
      'Perfumes de autor de larga fijación, billeteras plena flor, relojes minimalistas, cinturones reversibles y accesorios diseñados para durar.',
    subcategories: [
      { id: 'perfumes', label: 'Perfumes' },
      { id: 'billeteras', label: 'Billeteras' },
      { id: 'relojes', label: 'Relojes' },
      { id: 'cinturones', label: 'Cinturones' },
      { id: 'accesorios', label: 'Accesorios' },
    ],
  },
} as const;
