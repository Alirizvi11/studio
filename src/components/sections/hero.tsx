"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const HeroSection = () => {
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

                <div className="relative h-[400px] md:h-full w-full max-w-lg mx-auto md:mx-0 flex items-center justify-center">
                    <div className="absolute w-full h-full animate-galaxy-spin">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div
                                key={i}
                                className="absolute inset-0"
                                style={{ transform: `rotate(${i * 120}deg)` }}
                            >
                                <div className="absolute w-full h-full animate-galaxy-arm-spin">
                                    {Array.from({ length: 30 }).map((_, j) => (
                                        <div
                                            key={j}
                                            className="absolute w-1.5 h-1.5 rounded-full bg-primary/80 animate-galaxy-particle"
                                            style={{
                                                top: `50%`,
                                                left: `${j * 3 + 5}%`,
                                                animationDelay: `${j * 0.1}s, ${i * 0.5}s`,
                                                opacity: 1 - j / 30,
                                            }}
                                        ></div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white blur-sm"></div>
                    </div>
                </div>

            </div>
        </div>
    </section>
  );
};

export default HeroSection;
