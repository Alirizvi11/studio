import { cn } from "@/lib/utils";
import * as React from "react";

const Logo = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>(
  ({ className, ...props }, ref) => (
    <svg
      ref={ref}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6 text-primary", className)}
      {...props}
    >
        <path d="M7.5 19.5c.83.83 2.17.83 3 0l9-9c.83-.83.83-2.17 0-3l-9-9c-.83-.83-2.17-.83-3 0l-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 12l-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M4.5 4.5l9 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
);
Logo.displayName = "Logo";

export { Logo };
