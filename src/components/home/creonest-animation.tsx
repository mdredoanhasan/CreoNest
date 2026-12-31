import { BrandIcon } from "@/components/shared/brand-icon";
import { MarketplaceImage } from "@/components/shared/marketplace-image";
import { getMediaUrl } from "@/lib/media";
import type { Product } from "@/types";

function StageProductTile({
  product,
  fallback,
  className,
}: {
  product?: Product;
  fallback: string;
  className: string;
}) {
  return (
    <div className={`p ${className}`}>
      {product ? (
        <>
          <MarketplaceImage
            src={getMediaUrl(product.thumbnail)}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 25vw, 12vw"
            className="stage-tile-image object-cover"
          />
          <span className="stage-tile-shade" />
          <span className="stage-tile-copy">
            <span>{product.category}</span>
            <strong>{product.name}</strong>
            <span>${product.discountPrice ?? product.price}</span>
          </span>
        </>
      ) : (
        fallback
      )}
    </div>
  );
}

export function CreonestAnimation({
  product,
  products = [],
}: {
  product?: Product;
  products?: Product[];
}) {
  const supportingProducts = products
    .filter((item) => item._id !== product?._id)
    .slice(0, 2);

  return (
    <div className="stage" role="group" aria-label="Animated showcase of CreoNest digital products">
      <div className="p stage-bar">
        <BrandIcon size={26} className="stage-logo" />
        <span className="stage-wordmark">CreoNest</span>
      </div>
      <div className="p stage-product">
        {product ? (
          <>
            <MarketplaceImage
              src={getMediaUrl(product.thumbnail)}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 45vw, 24vw"
              className="object-cover"
            />
            <span className="stage-product-shade" />
            <div className="stage-product-details">
              <span>{product.category} · from ${product.discountPrice ?? product.price}</span>
              <strong>{product.name}</strong>
            </div>
          </>
        ) : (
          "UI Kit"
        )}
      </div>
      <StageProductTile
        product={supportingProducts[0]}
        fallback="</> Code"
        className="stage-code"
      />
      <StageProductTile
        product={supportingProducts[1]}
        fallback="E-book"
        className="stage-ebook"
      />
      <div className="p stage-graphics">◆ ▲ ● Graphics</div>
      <div className="p stage-slides">Slides</div>
      <div className="done" />
    </div>
  );
}
