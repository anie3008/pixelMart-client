import { BecomeSellerSection } from "@/components/home/BecomeSellerSection";
import { CustomerReviewsSection } from "@/components/home/CustomerReviewsSection";
import { FeaturedCreatorsSection } from "@/components/home/FeaturedCreatorsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { ProductShowcaseSection } from "@/components/home/ProductShowcaseSection";
import { Reveal } from "@/components/home/Reveal";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { getHomeMarketplaceData } from "@/features/home/homeApi";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data, error } = await getHomeMarketplaceData();

  return (
    <main className="home-page">
      <HeroSection />

      {error ? (
        <div className="form-feedback form-feedback-error home-error" role="status">
          {error}
        </div>
      ) : null}

      <Reveal>
        <ProductShowcaseSection
          id="featured-products"
          eyebrow="Featured"
          title="Featured products"
          description="A curated selection of approved digital resources from active PixelMart sellers."
          products={data.featuredProducts}
          emptyMessage="Approved products will appear here once sellers publish them."
        />
      </Reveal>

      <Reveal>
        <ProductShowcaseSection
          id="trending-products"
          eyebrow="Popular"
          title="Trending products"
          description="Ranked by completed paid purchases across the marketplace."
          products={data.trendingProducts}
          emptyMessage="Trending rankings appear once products have been purchased."
        />
      </Reveal>

      <Reveal>
        <FeaturedCreatorsSection creators={data.featuredCreators} />
      </Reveal>

      <Reveal>
        <WhyChooseSection />
      </Reveal>

      <Reveal>
        <CustomerReviewsSection reviews={data.customerReviews} />
      </Reveal>

      <Reveal>
        <ProductShowcaseSection
          id="recently-added"
          eyebrow="Just published"
          title="Recently added products"
          description="The newest approved digital resources to land on PixelMart."
          products={data.recentProducts}
          emptyMessage="Newly approved products will show up here."
        />
      </Reveal>

      <Reveal>
        <BecomeSellerSection />
      </Reveal>
    </main>
  );
}
