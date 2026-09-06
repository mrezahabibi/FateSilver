
import { useState } from "react";
import { Hero } from "../components/sections/Hero";
import { BrandIntro } from "../components/sections/BrandIntro";
import { WhyFateSilver } from "../components/sections/WhyFateSilver";
import { ProductsShowcase } from "../components/sections/ProductsShowcase";
import { SilverEducation } from "../components/sections/SilverEducation";
import { InvestmentTypes } from "../components/sections/InvestmentTypes";
import { MarketInfo } from "../components/sections/MarketInfo";
import { NewsSection } from "../components/sections/NewsSection";
import { ContactSection } from "../components/sections/ContactSection";
import { ContactModal } from "../components/contact/ContactModal";
import { Product } from "../types/product";

export default function HomePage() {
  const [contactOpen, setContactOpen] = useState(false);
  const [contactProduct, setContactProduct] = useState<Product | null>(null);

  function openContact(product?: Product) {
    setContactProduct(product ?? null);
    setContactOpen(true);
  }

  function closeContact() {
    setContactOpen(false);
    setContactProduct(null);
  }

  return (
    <div className="min-h-screen bg-ink-950">
      <main>
        <Hero onOpenContact={() => openContact()} />

        <BrandIntro />

        <WhyFateSilver />

        <ProductsShowcase
          onRequestInfo={(product) => openContact(product)}
        />

        <SilverEducation />

        <InvestmentTypes />

        <MarketInfo />

        <NewsSection />

        <ContactSection />
      </main>

      <ContactModal
        open={contactOpen}
        onClose={closeContact}
        presetProduct={contactProduct}
      />
    </div>
  );
}

