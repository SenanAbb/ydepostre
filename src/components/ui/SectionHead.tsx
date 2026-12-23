import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";

type Props = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "center" | "left";
  className?: string;
};

export function SectionHead({ id, eyebrow, title, lead, align = "center", className }: Props) {
  return (
    <Reveal
      className={cn(
        "mb-8 max-w-[60ch] md:mb-10",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      <span className="eyebrow">{eyebrow}</span>
      <h2 id={id} className="mt-3 text-h2">
        {title}
      </h2>
      {lead ? <p className="lead mt-3">{lead}</p> : null}
    </Reveal>
  );
}
