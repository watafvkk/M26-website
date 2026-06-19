/**
 * Semua gambar disimpan lokal di /public/images agar selalu tampil
 * saat demo ke client (tanpa bergantung CDN eksternal).
 */
export const images = {
  brand: {
    logo: "/images/brand/logo.png",
  },
  hero: {
    build: "/images/hero/slide-build.jpg",
    dyno: "/images/gallery/dyno-lab.png",
    parts: "/images/hero/slide-parts.jpg",
  },
  about: {
    workshop: "/images/about/workshop.jpg",
    location: "/images/about/location.jpg",
  },
  categories: {
    cvt: "/images/categories/cvt.jpg",
    karburator: "/images/categories/karburator.jpg",
    pembakaran: "/images/categories/pembakaran.jpg",
    knalpot: "/images/categories/knalpot.jpg",
    oli: "/images/categories/oli.jpg",
    aksesoris: "/images/categories/aksesoris.jpg",
  },
  gallery: {
    buildVario: "/images/gallery/build-vario.jpg",
    buildNmax: "/images/gallery/build-nmax.jpg",
    buildAerox: "/images/gallery/build-aerox.jpg",
    buildBeat: "/images/gallery/build-beat.jpg",
    buildMio: "/images/gallery/build-mio.jpg",
    buildPcx: "/images/gallery/build-pcx.jpg",
    buildDynoSession: "/images/gallery/build-dyno-session.png",
    buildDragM26: "/images/gallery/build-drag-m26.png",
    buildEnginePurple: "/images/gallery/build-engine-purple.png",
    buildVarioCvt: "/images/gallery/build-vario-cvt.png",
    buildEnginePrecision: "/images/gallery/build-engine-precision.png",
    dyno1: "/images/gallery/dyno-lab.png",
    dyno2: "/images/gallery/dyno-tuning.png",
    dyno3: "/images/gallery/dyno-graph-speed.png",
    dyno4: "/images/gallery/dyno-graph-rpm.png",
  },
  products: {
    roller: "/images/products/roller.jpg",
    vbelt: "/images/products/vbelt.jpg",
    karbu: "/images/products/karbu.jpg",
    cdi: "/images/products/cdi.jpg",
    busi: "/images/products/busi.jpg",
    knalpot: "/images/products/knalpot.jpg",
    oli: "/images/products/oli.jpg",
    kopling: "/images/products/kopling.jpg",
    filter: "/images/products/filter.jpg",
    handle: "/images/products/handle.jpg",
  },
} as const;

export const productGallery: Record<string, string[]> = {
  "roller-racing-8gr": [
    images.products.roller,
    images.categories.cvt,
    images.gallery.buildNmax,
  ],
  "v-belt-racing-pro": [
    images.products.vbelt,
    images.categories.cvt,
    images.gallery.buildAerox,
  ],
  "karbu-pe28-racing": [
    images.products.karbu,
    images.categories.karburator,
    images.gallery.buildMio,
  ],
  "cdi-racing-advance": [
    images.products.cdi,
    images.categories.pembakaran,
    images.gallery.dyno1,
  ],
  "busi-iridium-ngk": [
    images.products.busi,
    images.categories.pembakaran,
    images.gallery.dyno2,
  ],
  "knalpot-racing-underseat": [
    images.products.knalpot,
    images.categories.knalpot,
    images.gallery.buildBeat,
  ],
  "oli-mesin-racing-1l": [
    images.products.oli,
    images.categories.oli,
    images.about.workshop,
  ],
  "spring-clutch-racing": [
    images.products.kopling,
    images.categories.cvt,
    images.gallery.buildPcx,
  ],
  "filter-udara-racing": [
    images.products.filter,
    images.categories.aksesoris,
    images.gallery.buildVario,
  ],
  "handle-rem-racing": [
    images.products.handle,
    images.categories.aksesoris,
    images.gallery.buildNmax,
  ],
};
