import { SmoothScrollProvider } from "@/components/layout/smooth-scroll-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Journey } from "@/components/sections/journey";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";
import { Certifications } from "@/components/sections/certifications";
import { Achievements } from "@/components/sections/achievements";
import { Volunteering } from "@/components/sections/volunteering";
import { PowerHost } from "@/components/powers/power-host";
import { Backdrop } from "@/components/backdrops/backdrop";
import { GuideDock } from "@/components/ui/guide-dock";
import { TooltipLayer } from "@/components/ui/tooltip-layer";
import { Contact } from "@/components/sections/contact";

export default function Home() {
  return (
    <SmoothScrollProvider>
      <Navbar />
      <main>
        <Hero />
        <Journey />
        <Projects />
        <Experience />
        <Skills />
        <Certifications />
        <Achievements />
        <Volunteering />
        <About />
        <Contact />
      </main>
      <Footer />
      <Backdrop />
      <GuideDock />
      <TooltipLayer />
      <PowerHost />
    </SmoothScrollProvider>
  );
}
