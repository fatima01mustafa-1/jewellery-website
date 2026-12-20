import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { FeaturedCategories } from "@/components/home/FeaturedCategories";
import { BestSellers } from "@/components/home/BestSellers";
import { HeritageSection } from "@/components/home/HeritageSection";
import { Newsletter } from "@/components/home/Newsletter";
import { homepageMetadata } from "@/lib/seo";

export const metadata = homepageMetadata();

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FeaturedCategories />
        <BestSellers />
        <HeritageSection />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}
