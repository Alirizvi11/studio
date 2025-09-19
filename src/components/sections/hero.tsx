"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";

const taglines = [
  "Every schema tells a story. Every commit leaves a legacy.",
  "Building tomorrow's infrastructure with spirit-led architecture.",
  "From database roots to decentralized futures.",
];

const HeroSection = () => {
  const [currentTaglineIndex, setCurrentTaglineIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setCurrentTaglineIndex((prevIndex) => (prevIndex + 1) % taglines.length);
        setIsFading(false);
      }, 500);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="home" className="relative h-screen flex items-center justify-center text-center overflow-hidden">
      <div className="container px-4 md:px-6 z-10">
        <div className="flex flex-col items-center space-y-6">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white to-neutral-400">
            Ali Rizvi
          </h1>
          <p className="max-w-[700px] text-lg md:text-xl text-primary-foreground font-medium">
            Architect of Scalable Systems & Spiritual Impact
          </p>
          <div className="h-8">
            <p
              className={`max-w-[500px] text-muted-foreground transition-opacity duration-500 ease-in-out ${
                isFading ? "opacity-0" : "opacity-100"
              }`}
            >
              &ldquo;{taglines[currentTaglineIndex]}&rdquo;
            </p>
          </div>
          <a href="#about">
            <Button size="lg" variant="outline" className="rounded-full bg-transparent group">
              Explore My Work
              <ArrowDown className="ml-2 h-4 w-4 transition-transform group-hover:translate-y-1" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
