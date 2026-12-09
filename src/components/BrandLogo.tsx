import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** Use "light" on ivory/cream/white surfaces, "dark" on dark/burgundy surfaces */
  surface?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "h-9 w-auto",
  md: "h-11 w-auto",
  lg: "h-16 w-auto",
};

export function BrandLogo({
  surface = "light",
  size = "md",
  className,
}: BrandLogoProps) {
  if (surface === "dark") {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl bg-[#FCF8EE] px-2.5 py-1 shadow-xs border border-[#C6A568]/40",
          className
        )}
      >
        <img
          src="/precious-meets-logo.jpg"
          alt="Precious Meets — Every Meet Matters"
          className={cn(SIZE_CLASSES[size], "object-contain mix-blend-multiply select-none")}
        />
      </span>
    );
  }

  return (
    <img
      src="/precious-meets-logo.jpg"
      alt="Precious Meets — Every Meet Matters"
      className={cn(
        SIZE_CLASSES[size],
        "object-contain mix-blend-multiply select-none",
        className
      )}
    />
  );
}

