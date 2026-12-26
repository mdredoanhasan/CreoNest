import Image from "next/image";

type BrandIconProps = {
  size?: number;
  className?: string;
};

export function BrandIcon({ size = 36, className }: BrandIconProps) {
  return (
    <Image
      src="/pixelmart-icon.svg"
      alt=""
      width={size}
      height={size}
      className={className}
    />
  );
}
