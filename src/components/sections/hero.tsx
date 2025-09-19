"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown, ShieldCheck } from "lucide-react";
import Link from "next/link";
import dynamic from 'next/dynamic';

const Spline = dynamic(() => import('@splinetool/react-spline'), {
  ssr: false,
});


const HeroSection = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <section id="home" className="relative h-screen flex items-center justify-center text-center overflow-hidden">
        <div className="container px-4 md:px-6 z-10 grid md:grid-cols-2 gap-8 items-center">
            <div className="flex flex-col items-center md:items-start space-y-6 text-center md:text-left">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white to-neutral-400">
                MedLedger
            </h1>
            <p className="max-w-[700px] text-lg md:text-xl text-muted-foreground font-medium">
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
            <div className="relative h-[400px] md:h-full w-full">
                {isMounted && (
                    <Spline
                        scene="https://prod.spline.design/Pua1-aMgl3z4H-J0/scene.splinecode" 
                        className="absolute inset-0 w-full h-full"
                    />
                )}
            </div>
        </div>
    </section>
  );
};

export default HeroSection;
