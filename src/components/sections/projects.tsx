import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ExternalLink } from "lucide-react";

const projects = [
  {
    title: "MedLedger2",
    description: "A decentralized healthcare platform leveraging blockchain for secure medical records. Features QR scanner flows for CID verification on IPFS.",
    image: PlaceHolderImages.find(p => p.id === 'medledger'),
    demoUrl: "#",
    codeUrl: "#",
  },
  {
    title: "Forzentix",
    description: "A comprehensive DeFi solution with premium README branding. Focused on reproducible workflows and judge-friendly deployment for hackathon success.",
    image: PlaceHolderImages.find(p => p.id === 'forzentix'),
    demoUrl: "#",
    codeUrl: "#",
  },
];

const ProjectsSection = () => {
  return (
    <section id="projects" className="py-24 sm:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Featured Projects
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            Crafted with backend-first clarity and a commitment to real-world impact.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project) => (
            <Card key={project.title} className="overflow-hidden group transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
              {project.image && (
                <div className="aspect-video overflow-hidden">
                  <Image
                    src={project.image.imageUrl}
                    alt={project.title}
                    width={600}
                    height={400}
                    data-ai-hint={project.image.imageHint}
                    className="object-cover w-full h-full transition-transform group-hover:scale-105"
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-2xl">{project.title}</CardTitle>
                <CardDescription>{project.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                    <Button>
                      Live Demo <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                  <a href={project.codeUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline">
                      View Code <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
