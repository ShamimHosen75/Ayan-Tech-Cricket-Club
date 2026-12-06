import Image from "next/image";
import crest from "../../public/brand/crest.png";
import { club } from "@/content/club";

/** The approved crest. Always square, never cropped or recoloured. */
export function Crest({
  size,
  decorative = false,
  priority = false,
  className,
}: {
  size: number;
  decorative?: boolean;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={crest}
      alt={decorative ? "" : `${club.name} crest`}
      width={size}
      height={size}
      sizes={`${size}px`}
      priority={priority}
      className={className}
    />
  );
}
