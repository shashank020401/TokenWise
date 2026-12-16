import CostPreview from "../components/home/CostPreview";
import CTA from "../components/home/CTA";
import FAQ from "../components/home/FAQ";
import Features from "../components/home/Features";
import Hero from "../components/home/Hero";
import HowItWorks from "../components/home/HowItWorks";
import Providers from "../components/home/Providers";

const Home = () => {
  return (
    <>
      <Hero />
      <Providers />
      <CostPreview />
      <Features />
      <HowItWorks />
      <FAQ />
      <CTA />
    </>
  );
};

export default Home;
