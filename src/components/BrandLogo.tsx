import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** Use "light" on ivory/cream/white surfaces, "dark" on dark/burgundy surfaces */
  surface?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  /** Show the PM monogram icon next to the wordmark */
  showIcon?: boolean;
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
  showIcon = true,
  className,
}: BrandLogoProps) {
  const logoContent = (
    <span className="inline-flex items-center gap-2 select-none">
      {showIcon && (<img
        src="/pm-logo-icon.png"
        alt="Precious Meets icon"
        className={cn(SIZE_CLASSES[size], "object-contain")}
      />)}
      <img
        src="/pm-logo-wordmark.png"
        alt="Precious Meets"
        className={cn(SIZE_CLASSES[size], "object-contain translate-y-0.5", showIcon && "-ml-1")}
      />
    </span>
  );

  if (surface === "dark") {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl bg-[#FCF8EE] px-2.5 py-1 shadow-xs border border-[#C6A568]/40",
          className
        )}
      >
        {logoContent}
      </span>
    );
  }

  return <span className={cn("inline-flex items-center", className)}>{logoContent}</span>;
}

