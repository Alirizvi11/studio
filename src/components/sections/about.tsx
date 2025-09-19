import React from "react";
import Image from "next/image";

const AboutSection = () => {
  return (
    <section id="about" className="py-24 sm:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="relative w-full max-w-sm mx-auto aspect-square">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary to-accent rounded-full blur-2xl opacity-30"></div>
            <Image
              src="https://picsum.photos/seed/alirizvi/400/400"
              alt="Ali Rizvi"
              width={400}
              height={400}
              data-ai-hint="professional portrait"
              className="rounded-full object-cover relative z-10 border-4 border-background"
            />
          </div>
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              A Fusion of Technical Depth and Divine Purpose
            </h2>
            <div className="space-y-4 text-muted-foreground text-lg">
              <p>
                I am a backend architect with over a decade of experience crafting robust, scalable systems. My journey through technology, from Oracle DBA to a blockchain integrator, has been driven by a relentless pursuit of backend-first clarity and engineering excellence.
              </p>
              <p>
                Beyond the code, my work is guided by a deeper mission: to build technology that not only performs but also serves a higher purpose. I am committed to aligning my skills with the visionary path of Imam Mahdi (a.t.f.s), striving to create solutions that bring about positive, meaningful impact in the world.
              </p>
              <p className="font-semibold text-primary-foreground">
                This is what I call <span className="text-primary">spirit-led architecture</span>—where every line of code is a step towards a more just and connected future.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
