import React from "react";
import { Github, Linkedin } from "lucide-react";
import { Logo } from "@/components/ui/logo";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-background border-t">
      <div className="container mx-auto px-4 py-8 md:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Logo className="h-8 w-8 text-primary" />
            <span className="font-bold text-lg text-primary-foreground">MedLedger</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {year} MedLedger by Ali Rizvi. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href="https://github.com/alirizvi" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <Github className="h-6 w-6 text-muted-foreground transition-colors hover:text-primary" />
            </a>
            <a href="https://linkedin.com/in/arizvi" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <Linkedin className="h-6 w-6 text-muted-foreground transition-colors hover:text-primary" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
