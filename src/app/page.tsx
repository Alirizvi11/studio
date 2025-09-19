import Header from "@/components/layout/header";
import HeroSection from "@/components/sections/hero";
import FeaturesSection from "@/components/sections/features";
import SpiritualSection from "@/components/sections/spiritual";
import Footer from "@/components/layout/footer";
import {Button} from "@/components/ui/button";
import Link from "next/link";
import {ShieldCheck} from "lucide-react";
import ContactForm from "@/components/sections/contact";
import ShootingStars from "@/components/layout/shooting-stars";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden">
          <ShootingStars />
          <div className="absolute inset-0 bg-grid-white/[0.07] [mask-image:linear-gradient(to_bottom,white_10%,transparent_90%)]"></div>
          <div 
            className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 rounded-full bg-primary/10 blur-3xl animate-pulse"
            style={{ animationDelay: '0s' }}
          ></div>
          <div 
            className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-secondary/10 blur-3xl animate-pulse"
            style={{ animationDelay: '2s' }}
          ></div>
           <div 
            className="absolute -top-1/4 -right-1/4 w-1/3 h-1/3 rounded-full bg-accent/10 blur-3xl animate-pulse"
            style={{ animationDelay: '4s' }}
          ></div>
        </div>

        <HeroSection />
        <FeaturesSection />

        <section id="demo" className="py-24 sm:py-32">
          <div className="container mx-auto px-4 md:px-6 text-center">
             <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Experience the Future of Healthcare
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-muted-foreground mb-8">
              Launch the demo to see how MedLedger uses blockchain to provide secure, verifiable, and instant access to patient records.
            </p>
            <Link href="/login">
              <Button size="lg">
                <ShieldCheck className="mr-2 h-5 w-5"/>
                Launch Verification Demo
              </Button>
            </Link>
          </div>
        </section>

        <SpiritualSection />
        <ContactForm />
      </main>
      <Footer />
    </div>
  );
}
