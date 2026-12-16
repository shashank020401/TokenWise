import CostPreview from "../components/home/CostPreview";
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
    </>
  );
};

export default Home;
