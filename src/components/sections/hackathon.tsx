import React from "react";
import { Award, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const HackathonSection = () => {
  return (
    <section id="hackathons" className="py-24 sm:py-32 bg-card">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
           <div className="flex justify-center">
             <div className="relative">
                <Zap className="h-48 w-48 text-primary/10" strokeWidth={1}/>
                <Award className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-24 w-24 text-primary" strokeWidth={1.5} />
             </div>
          </div>
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Hackathon Impact: Leading with Precision
            </h2>
            <div className="space-y-4 text-muted-foreground text-lg">
              <p>
                At the Avalanche hackathon, I took a leadership role in architecting and deploying our project. My focus on creating reproducible workflows and judge-friendly deployments was key to our success.
              </p>
              <p>
                By implementing robust, backend-first clarity from the start, we were able to build a resilient and impressive demo under pressure. This experience solidified my belief in the power of well-structured architecture to enable rapid innovation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HackathonSection;
