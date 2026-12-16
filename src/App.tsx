import SmoothScroll from "@/components/SmoothScroll";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Problem from "@/components/Problem";
import SharedMemory from "@/components/SharedMemory";
import Features from "@/components/Features";
import Steps from "@/components/Steps";
import UseCases from "@/components/UseCases";
import Pricing from "@/components/Pricing";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

export default function App() {
  return (
    <SmoothScroll>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <SharedMemory />
        <Features />
        <Steps />
        <UseCases />
        <Pricing />
        <FinalCTA />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
