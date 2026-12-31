import Image, { type ImageProps } from "next/image";
import { getMediaUrl, isImgbbImage, isSupportedMarketplaceImage } from "@/lib/media";

export function MarketplaceImage({ src, alt, style, unoptimized, ...props }: ImageProps) {
  const resolvedSrc = typeof src === "string" ? getMediaUrl(src) : src;
  const supported = typeof resolvedSrc !== "string" || isSupportedMarketplaceImage(resolvedSrc);
  const safeSrc = supported ? resolvedSrc : "/creonest-icon.svg";
  const serverStored = typeof safeSrc === "string" && safeSrc.includes("/api/files/");

  return (
    <Image
      {...props}
      src={safeSrc}
      alt={supported ? alt : ""}
      style={supported ? style : { ...style, objectFit: "contain" }}
      unoptimized={unoptimized ?? (!supported || serverStored || (typeof safeSrc === "string" && isImgbbImage(safeSrc)))}
    />
  );
}
