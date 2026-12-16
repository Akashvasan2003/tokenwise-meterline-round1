import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("button", { variants: { variant: { primary: "button-primary", secondary: "button-secondary" } }, defaultVariants: { variant: "primary" } });
type ButtonLinkProps = { href: string; children: ReactNode; className?: string } & VariantProps<typeof buttonVariants>;

export function ButtonLink({ href, children, className, variant }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant }), className)} href={href}>{children}<ArrowRight size={16} aria-hidden="true" /></Link>;
}
