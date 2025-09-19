import { Badge } from "@/components/ui/badge";
import React from "react";
import { Database, Code, ShieldCheck, GitMerge, Bot, Wind } from "lucide-react";

const skillCategories = [
  {
    title: "Backend & Databases",
    icon: <Database className="h-5 w-5" />,
    skills: ["Node.js", "Express.js", "Oracle DBA", "SQL", "REST APIs"],
  },
  {
    title: "Blockchain & Web3",
    icon: <ShieldCheck className="h-5 w-5" />,
    skills: ["Smart Contracts", "Ethers.js", "IPFS", "Solidity", "Hardhat"],
  },
  {
    title: "Frontend & Tooling",
    icon: <Code className="h-5 w-5" />,
    skills: ["React", "Next.js", "TailwindCSS", "Git/GitHub", "Docker"],
  },
  {
    title: "Core Competencies",
    icon: <Bot className="h-5 w-5" />,
    skills: ["System Architecture", "Troubleshooting", "Performance Tuning", "Agile Methodologies"],
  },
];

const SkillsSection = () => {
  return (
    <section id="skills" className="py-24 sm:py-32 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Technical Proficiency
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            A versatile skill set honed to deliver precision, performance, and demo-ready results.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {skillCategories.map((category) => (
            <div
              key={category.title}
              className="p-6 rounded-lg border bg-card hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center gap-4 mb-4">
                <span className="text-primary">{category.icon}</span>
                <h3 className="text-xl font-semibold text-primary-foreground">
                  {category.title}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
