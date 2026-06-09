import Link from "next/link";
import type { ReactNode } from "react";

type LuxuryButtonVariant = "primary" | "outline" | "ghost";

interface LuxuryButtonBaseProps {
  children: ReactNode;
  variant?: LuxuryButtonVariant;
  className?: string;
  fullWidth?: boolean;
}

interface LuxuryButtonAsButton extends LuxuryButtonBaseProps {
  href?: undefined;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}

interface LuxuryButtonAsLink extends LuxuryButtonBaseProps {
  href: string;
  type?: never;
  disabled?: never;
  onClick?: never;
}

type LuxuryButtonProps = LuxuryButtonAsButton | LuxuryButtonAsLink;

const variantClass: Record<LuxuryButtonVariant, string> = {
  primary: "btn-primary",
  outline: "btn-outline",
  ghost:
    "inline-flex items-center justify-center font-label-md text-primary tracking-[0.18em] uppercase transition-colors duration-200 hover:text-primary-container",
};

export function LuxuryButton({
  children,
  variant = "primary",
  className = "",
  fullWidth,
  ...props
}: LuxuryButtonProps) {
  const classes = `${variantClass[variant]} ${fullWidth ? "w-full" : ""} ${className}`.trim();

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  const { type = "button", disabled, onClick } = props as LuxuryButtonAsButton;
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
