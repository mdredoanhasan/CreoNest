import Image, { type ImageProps } from "next/image";
import { isImgbbImage, isSupportedMarketplaceImage } from "@/lib/media";

export function MarketplaceImage({ src, alt, style, unoptimized, ...props }: ImageProps) {
  const supported = typeof src !== "string" || isSupportedMarketplaceImage(src);
  const safeSrc = supported ? src : "/pixelmart-icon.svg";

  return (
    <Image
      {...props}
      src={safeSrc}
      alt={supported ? alt : ""}
      style={supported ? style : { ...style, objectFit: "contain" }}
      unoptimized={unoptimized ?? (!supported || (typeof safeSrc === "string" && isImgbbImage(safeSrc)))}
    />
  );
}
