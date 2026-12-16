import Hero from "../components/home/Hero";
import Providers from "../components/home/Providers";
import CostPreview from "../components/home/CostPreview";
import Features from "../components/home/Features";
import HowItWorks from "../components/home/HowItWorks";
import FAQ from "../components/home/FAQ";
import CTA from "../components/home/CTA";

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
