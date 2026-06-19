import { HeroCarousel } from "@/components/home/HeroCarousel";
import { BrandStrip } from "@/components/home/BrandStrip";
import { Services } from "@/components/home/Services";
import { DynoGallery } from "@/components/home/DynoGallery";
import { BuildGallery } from "@/components/home/BuildGallery";
import { PartsStrip } from "@/components/home/PartsStrip";
import { HomeQuickLinks } from "@/components/home/HomeQuickLinks";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { AboutStrip, Location } from "@/components/home/About";
import { getBuildGallery, getDynoGallery, getProducts } from "@/lib/catalog/store";
import { attachRatingToProduct } from "@/lib/catalog/product-rating";
import { getSummariesForProducts } from "@/lib/catalog/ratings-store";

export default function HomePage() {
  const dynoGallery = getDynoGallery();
  const buildGallery = getBuildGallery();
  const products = getProducts();
  const summaries = getSummariesForProducts(products.map((p) => p.id));
  const productsWithRatings = products.map((p) =>
    attachRatingToProduct(p, summaries[p.id] ?? { ratingAvg: 0, ratingCount: 0 }),
  );

  return (
    <>
      <HeroCarousel />
      <BrandStrip />
      <Services />
      <FeaturedProducts products={productsWithRatings} />
      <DynoGallery items={dynoGallery} />
      <BuildGallery items={buildGallery} />
      <PartsStrip />
      <HomeQuickLinks />
      <AboutStrip />
      <Location />
    </>
  );
}
