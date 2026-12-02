import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BookingPanel } from "@/components/BookingPanel";
import {
  AboutSection,
  CtaSection,
  HeroSection,
  NationwideNetworkSection,
  ServicesSection,
  WhyChooseSection,
} from "@/components/LandingSections";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <BookingPanel variant="hero-integrated" />
        <ServicesSection />
        <WhyChooseSection />
        <NationwideNetworkSection />
        <AboutSection />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
