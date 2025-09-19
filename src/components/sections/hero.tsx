"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown, ShieldCheck } from "lucide-react";
import Link from "next/link";

const HeroSection = () => {

  return (
    <section id="home" className="relative h-screen flex items-center justify-center text-center overflow-hidden">
        <div className="container px-4 md:px-6 z-10">
            <div className="flex flex-col items-center space-y-6">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white to-neutral-400">
                    MedLedger
                </h1>
                <p className="max-w-[700px] text-lg md:text-xl text-muted-foreground font-medium">
                    Secure, Verifiable, and Instant Patient Record Verification on the Blockchain.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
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
        </div>
    </section>
  );
};

export default HeroSection;