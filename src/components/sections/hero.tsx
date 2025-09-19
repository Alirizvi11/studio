"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const HeroSection = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      // Normalize position to center of the screen
      const x = (event.clientX - window.innerWidth / 2) / window.innerWidth;
      const y = (event.clientY - window.innerHeight / 2) / window.innerHeight;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="container px-4 md:px-6 z-10">
            <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-6">
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white to-neutral-400">
                        MedLedger
                    </h1>
                    <p className="max-w-[600px] text-lg md:text-xl text-muted-foreground font-medium">
                        Secure, Verifiable, and Instant Patient Record Verification on the Blockchain.
                    </p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4">
                        <Link href="/login">
                        <Button size="lg">
                            <ShieldCheck className="mr-2 h-5 w-5"/>
                            Launch Verification Demo
                        </Button>
                        </Link>
                        <a href="#features">
                        <Button size="lg" variant="outline" className="rounded-full bg-transparent group">
                            Learn More
                            <ArrowDown className="ml-2 h-4 w-4 transition-transform group-hover:translate-y-1" />
                        </Button>
                        </a>
                    </div>
                </div>

                <div className="relative h-[300px] md:h-[400px] w-full max-w-md mx-auto md:mx-0 flex items-center justify-center [perspective:800px]">
                    <div
                        className="galaxy-container"
                        style={{
                          transform: `rotateX(${-mousePosition.y * 20}deg) rotateY(${mousePosition.x * 20}deg)`
                        }}
                    >
                        <div className="galaxy-stars"></div>
                        <div className="galaxy-core"></div>
                        <div className="galaxy-arm"></div>
                        <div className="galaxy-arm"></div>
                        <div className="galaxy-arm"></div>
                    </div>
                </div>

            </div>
        </div>
    </section>
  );
};

export default HeroSection;
