import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";

type Variant = "sell" | "primary" | "ghost" | "danger";
type Size = "md" | "lg";

function classes(variant: Variant, size: Size, className?: string) {
  return cn(
    "btn",
    variant === "sell" && "btn-sell",
    variant === "primary" && "btn-primary",
    variant === "ghost" && "btn-ghost",
    variant === "danger" && "btn-danger",
    size === "lg" && "btn-lg",
    className,
  );
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

/** Botón con aspecto de CTA que navega. Usa <Link> para rutas internas y <a> para anclas. */
export function ButtonLink({ href, variant = "primary", size = "md", className, children, ...rest }: LinkProps) {
  const cls = classes(variant, size, className);
  if (href.startsWith("#") || href.startsWith("/#")) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: BtnProps) {
  return <button type={type} className={classes(variant, size, className)} {...rest} />;
}
