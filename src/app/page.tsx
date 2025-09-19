import Header from "@/components/layout/header";
import HeroSection from "@/components/sections/hero";
import AboutSection from "@/components/sections/about";
import SkillsSection from "@/components/sections/skills";
import ProjectsSection from "@/components/sections/projects";
import HackathonSection from "@/components/sections/hackathon";
import SpiritualSection from "@/components/sections/spiritual";
import ContactSection from "@/components/sections/contact";
import Footer from "@/components/layout/footer";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="absolute top-0 left-0 w-full h-full -z-10">
          <div className="absolute inset-0 bg-grid-white/[0.07] [mask-image:linear-gradient(to_bottom,white_10%,transparent_90%)]"></div>
          <div 
            className="absolute top-0 left-0 w-full h-[100vh] bg-cover bg-no-repeat bg-center"
            style={{
              backgroundImage: 'radial-gradient(ellipse 80% 80% at 50% -20%, hsl(var(--background)), transparent), radial-gradient(ellipse 50% 50% at 50% 120%, hsl(var(--accent) / 0.3), transparent)',
            }}
          ></div>
        </div>

        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <HackathonSection />
        <SpiritualSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
