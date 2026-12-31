"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Flame,
  LockKeyhole,
  Sparkles,
  WandSparkles,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SearchBar } from "./search-bar";
import { CategoryMarquee } from "./category-marquee";
import { CreonestAnimation } from "./creonest-animation";
import { ProductCard } from "@/components/products/product-card";
import { MarketplaceImage } from "@/components/shared/marketplace-image";
import { useApiQuery } from "@/lib/use-api-query";
import { getMediaUrl } from "@/lib/media";
import type { Product } from "@/types";

const words = ["Templates", "UI Kits", "E-books", "Icons"];
const categoryEntranceOffsets = [
  { x: -180, y: -120, rotate: -12 },
  { x: 180, y: -120, rotate: 12 },
  { x: 180, y: 120, rotate: 16 },
  { x: -180, y: 120, rotate: -16 },
];

type HomeEditorialNote = {
  _id: string;
  productId: string;
  productName: string;
  thumbnail?: string;
  userName: string;
  comment: string;
};
type HomeCategory = { name: string; count: number; thumbnail: string };
type HomeStats = { assetCount: number; creatorCount: number };

function EditorialNoteCard({ note }: { note: HomeEditorialNote }) {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-background shadow-(--shadow) transition-colors hover:border-accent">
      {note.thumbnail ? (
        <div className="relative aspect-16/10 overflow-hidden">
          <MarketplaceImage
            src={getMediaUrl(note.thumbnail)}
            alt=""
            fill
            sizes="(max-width: 768px) 80vw, 300px"
            className="object-cover transition-transform duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-transparent" />
          <span className="absolute bottom-3 left-4 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.16em] text-white">
            Studio pick
          </span>
        </div>
      ) : null}
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-accent">
            Editorial note
          </p>
          <Sparkles size={15} className="shrink-0 text-accent" />
        </div>
        <h3 className="mt-3 text-lg font-bold leading-6">{note.productName}</h3>
        <p className="mt-3 text-sm leading-6 text-(--muted)">
          “{note.comment}”
        </p>
        <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
          <span className="grid size-9 place-items-center rounded-full bg-(--accent)/10 text-sm font-bold text-accent">
            P
          </span>
          <div>
            <p className="text-xs font-semibold">{note.userName}</p>
            <p className="mt-0.5 text-[10px] text-(--muted)">Catalog editors</p>
          </div>
        </div>
      </div>
    </article>
  );
}

function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export function HomePage() {
  const [wordIndex, setWordIndex] = useState(0);
  const [countdown, setCountdown] = useState("--:--:--");
  const categorySectionRef = useRef<HTMLElement | null>(null);
  const [categoriesVisible, setCategoriesVisible] = useState(false);
  const [trendingMarqueePaused, setTrendingMarqueePaused] = useState(false);
  const trendingMarqueePausedRef = useRef(false);
  const trendingPointerDownRef = useRef(false);
  const trendingScrollerRef = useRef<HTMLDivElement | null>(null);
  const trendingTrackRef = useRef<HTMLDivElement | null>(null);
  const trendingAutoScrollPositionRef = useRef<number | null>(null);
  const trendingScrollTimeoutRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const {
    data: catalog,
    error: catalogError,
    loading: catalogLoading,
  } = useApiQuery<{ products: Product[] }>("/api/products?limit=12&sort=sales", { authenticated: false });
  const {
    data: assetOfDayData,
    error: assetOfDayError,
    loading: assetOfDayLoading,
  } = useApiQuery<{ asset: Product | null }>("/api/asset-of-day", { authenticated: false });
  const {
    data: categoryData,
    error: categoryError,
    loading: categoriesLoading,
  } = useApiQuery<{ categories: HomeCategory[] }>("/api/categories", { authenticated: false });
  const {
    data: editorialData,
    error: editorialError,
    loading: editorialLoading,
  } = useApiQuery<{ reviews: HomeEditorialNote[] }>(
    "/api/reviews?source=editorial&limit=8",
    { authenticated: false },
  );
  const {
    data: stats,
    error: statsError,
    loading: statsLoading,
  } = useApiQuery<HomeStats>("/api/stats", { authenticated: false });
  const products = catalog?.products ?? [];
  const asset = assetOfDayData?.asset ?? null;
  const heroProduct = asset ?? products[0];
  const categories = categoryData?.categories ?? [];
  const editorialNotes = editorialData?.reviews ?? [];
  const editorialColumns = [0, 1, 2]
    .map((column) => editorialNotes.filter((_, index) => index % 3 === column))
    .filter((column) => column.length > 0);
  const creatorsById = new Map<string, Product>();
  for (const product of products) {
    const creatorId = product.sellerId ?? product.sellerName;
    if (creatorId && !creatorsById.has(creatorId))
      creatorsById.set(creatorId, product);
  }
  const creators = Array.from(creatorsById.values()).slice(0, 5);

  useEffect(() => {
    const section = categorySectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => setCategoriesVisible(entry.isIntersecting),
      { threshold: 0 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (trendingScrollTimeoutRef.current !== null)
        window.clearTimeout(trendingScrollTimeoutRef.current);
    },
    [],
  );

  useEffect(() => {
    const releasePointer = () => {
      if (!trendingPointerDownRef.current) return;
      trendingPointerDownRef.current = false;
      if (trendingScrollTimeoutRef.current !== null)
        window.clearTimeout(trendingScrollTimeoutRef.current);
      trendingScrollTimeoutRef.current = window.setTimeout(() => {
        trendingScrollTimeoutRef.current = null;
        trendingMarqueePausedRef.current = false;
        setTrendingMarqueePaused(false);
      }, 800);
    };

    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);
    return () => {
      window.removeEventListener("pointerup", releasePointer);
      window.removeEventListener("pointercancel", releasePointer);
    };
  }, []);

  useEffect(() => {
    const scroller = trendingScrollerRef.current;
    const track = trendingTrackRef.current;
    const firstCopy = track?.firstElementChild;
    if (!scroller || !(firstCopy instanceof HTMLElement) || trendingMarqueePaused || shouldReduceMotion) return;

    let frameId = 0;
    let previousFrameTime = 0;
    trendingAutoScrollPositionRef.current = scroller.scrollLeft;

    const scrollMarquee = (frameTime: number) => {
      if (trendingMarqueePausedRef.current) return;

      if (previousFrameTime === 0) previousFrameTime = frameTime;
      const elapsed = Math.min(frameTime - previousFrameTime, 1000);
      previousFrameTime = frameTime;

      const cycleWidth = firstCopy.getBoundingClientRect().width;
      if (cycleWidth > scroller.clientWidth) {
        const expectedPosition = trendingAutoScrollPositionRef.current;
        if (expectedPosition !== null && Math.abs(scroller.scrollLeft - expectedPosition) >= 1) {
          pauseTrendingMarquee();
          scheduleTrendingMarqueeResume();
          return;
        }

        const currentPosition = (expectedPosition ?? scroller.scrollLeft) % cycleWidth;
        const nextPosition = currentPosition + cycleWidth * (elapsed / 100_000);
        trendingAutoScrollPositionRef.current = nextPosition >= cycleWidth
          ? nextPosition - cycleWidth
          : nextPosition;
        scroller.scrollLeft = trendingAutoScrollPositionRef.current;
      }

      frameId = window.requestAnimationFrame(scrollMarquee);
    };

    frameId = window.requestAnimationFrame(scrollMarquee);
    return () => window.cancelAnimationFrame(frameId);
  }, [products.length, shouldReduceMotion, trendingMarqueePaused]);

  function pauseTrendingMarquee() {
    trendingMarqueePausedRef.current = true;
    setTrendingMarqueePaused(true);
    if (trendingScrollTimeoutRef.current !== null) {
      window.clearTimeout(trendingScrollTimeoutRef.current);
      trendingScrollTimeoutRef.current = null;
    }
  }

  function scheduleTrendingMarqueeResume() {
    if (trendingPointerDownRef.current) return;
    if (trendingScrollTimeoutRef.current !== null)
      window.clearTimeout(trendingScrollTimeoutRef.current);
    trendingScrollTimeoutRef.current = window.setTimeout(() => {
      trendingScrollTimeoutRef.current = null;
      trendingMarqueePausedRef.current = false;
      setTrendingMarqueePaused(false);
    }, 800);
  }

  function handleTrendingScroll(scroller: HTMLDivElement) {
    const lastAutoPosition = trendingAutoScrollPositionRef.current;
    if (lastAutoPosition !== null && Math.abs(scroller.scrollLeft - lastAutoPosition) < 1) return;

    pauseTrendingMarquee();
    scheduleTrendingMarqueeResume();
  }

  useEffect(() => {
    const interval = window.setInterval(
      () => setWordIndex((value) => (value + 1) % words.length),
      1800,
    );
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    function updateCountdown() {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(24, 0, 0, 0);
      setCountdown(formatCountdown(endOfDay.getTime() - now.getTime()));
    }

    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <>
      <section className="relative isolate flex min-h-170 items-center overflow-hidden bg-[var(--background)] md:min-h-190">
        <Image
          src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=2200&q=90"
          alt=""
          fill
          priority
          sizes="100vw"
          className="animate-ken-burns -z-20 object-cover object-center motion-reduce:animate-none"
        />
        <div className="hero-photo-overlay absolute inset-0 -z-10" />
        <div className="hero-dot-field absolute inset-y-0 right-0 -z-10 w-full animate-hero-drift opacity-55 motion-reduce:animate-none lg:w-[58%]" />
        <div className="hero-ambient absolute inset-0 -z-10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-t from-background to-transparent" />
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-4 py-20 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 text-xs font-semibold uppercase tracking-[.24em] text-(--muted)"
            >
              Independent finds for curious minds
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-5xl font-bold leading-[1.08] tracking-tight text-(--text) sm:text-6xl lg:text-7xl"
            >
              Your next idea
              <br />
              starts with{" "}
              <span className="text-accent">{words[wordIndex]}.</span>
            </motion.h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-(--muted) md:text-lg">
              Fresh digital goods, made by independent creators. Find the
              little spark that turns a good idea into your next big thing.
            </p>
            <div className="mt-8 max-w-xl">
              <SearchBar />
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-(--muted)">
              <span>
                <b className="text-(--text)">
                  {statsLoading
                    ? "..."
                    : statsError
                      ? "Unavailable"
                      : (stats?.assetCount ?? 0).toLocaleString()}
                </b>{" "}
                creator-made assets
              </span>
              <span>
                <b className="text-(--text)">
                  {statsLoading
                    ? "..."
                    : statsError
                      ? "Unavailable"
                      : (stats?.creatorCount ?? 0).toLocaleString()}
                </b>{" "}
                independent creators
              </span>
              <span className="flex items-center gap-1">
                <Check size={15} className="text-(--success)" /> Secure checkout
              </span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[460px]">
            <CreonestAnimation product={heroProduct} products={products} />
          </div>
        </div>
      </section>
      <div className="w-full py-6">
        <CategoryMarquee />
      </div>

      <section className="mx-auto max-w-7xl bg-(--background) px-4 py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
              Curated every day
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Asset of the day
            </h2>
          </div>
          <span className="rounded-full border border-border bg-(--surface) px-4 py-2 text-sm text-(--muted)">
            Today only{" "}
            <b className="ml-2 tabular-nums text-foreground">{countdown}</b>
          </span>
        </div>
        {asset ? (
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid overflow-hidden rounded-2xl border border-border bg-(--surface) lg:grid-cols-[1.2fr_.8fr]"
          >
            <div className="relative aspect-16/10 lg:aspect-auto lg:min-h-105">
              <MarketplaceImage
                src={getMediaUrl(asset.thumbnail)}
                alt={asset.name}
                fill
                sizes="70vw"
                className="object-cover"
              />
              <span className="absolute left-5 top-5 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-white">
                TODAY’S PICK
              </span>
            </div>
            <div className="flex flex-col justify-center p-7 md:p-10">
              <Sparkles className="text-accent" size={21} />
              <p className="mt-5 text-xs font-medium uppercase tracking-[.18em] text-(--muted)">
                {asset.category}
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight">
                {asset.name}
              </h3>
              <p className="mt-4 leading-7 text-(--muted)">
                {asset.shortDescription}
              </p>
              <div className="mt-7 flex items-center gap-5">
                <span className="text-2xl font-bold text-accent">
                  ${asset.discountPrice ?? asset.price}
                </span>
                <Link
                  href={`/products/${asset._id}`}
                  className="brutal-button inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm"
                >
                  Explore asset <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </motion.article>
        ) : assetOfDayLoading ? (
          <p className="rounded-xl border border-border p-8 text-center text-(--muted)">
            Loading today’s pick...
          </p>
        ) : assetOfDayError ? (
          <p
            role="alert"
            className="rounded-xl border border-border p-8 text-center text-accent"
          >
            {assetOfDayError}
          </p>
        ) : (
          <p className="rounded-xl border border-border p-8 text-center text-(--muted)">
            New marketplace picks are coming soon.
          </p>
        )}
      </section>

      <section className="mx-auto max-w-7xl bg-(--background) px-4 py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
              Handpicked for you
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Featured products
            </h2>
          </div>
          <Link
            href="/explore"
            className="flex items-center gap-2 text-sm font-medium text-(--muted) transition hover:text-accent"
          >
            Browse all <ArrowUpRight size={16} />
          </Link>
        </div>
        {catalogLoading ? (
          <p className="rounded-xl border border-border p-8 text-center text-(--muted)">
            Loading products...
          </p>
        ) : catalogError ? (
          <p
            role="alert"
            className="rounded-xl border border-border p-8 text-center text-accent"
          >
            {catalogError}
          </p>
        ) : products.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 6).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-border p-8 text-center text-(--muted)">
            No products listed yet.
          </p>
        )}
      </section>

      <section className="mx-auto max-w-7xl bg-(--background) px-4 py-16 md:py-24">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
            Fresh from the studio
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Recently added
          </h2>
        </div>
        {catalogLoading ? (
          <p className="text-sm text-(--muted)">Loading products...</p>
        ) : catalogError ? (
          <p role="alert" className="text-sm text-accent">
            {catalogError}
          </p>
        ) : products.length ? (
          <div className="grid gap-x-10 md:grid-cols-2">
            {products.slice(0, 6).map((product) => (
              <Link
                key={product._id}
                href={`/products/${product._id}`}
                className="group relative flex items-center gap-4 border-b border-border py-4 before:absolute before:bottom-0 before:left-0 before:top-0 before:w-0.5 before:scale-y-0 before:bg-accent before:transition-transform hover:bg-(--surface) hover:before:scale-y-100"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg">
                  <MarketplaceImage
                    src={getMediaUrl(product.thumbnail)}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold">
                    {product.name}
                  </h3>
                  <p className="mt-1 truncate text-xs text-(--muted)">
                    by {product.sellerName} <span className="px-1">·</span>{" "}
                    {product.category}
                  </p>
                </div>
                <span className="mr-3 text-sm font-semibold text-accent">
                  ${product.discountPrice ?? product.price}
                </span>
                <span className="grid size-8 place-items-center rounded-lg border border-border text-(--muted) transition group-hover:border-accent group-hover:text-accent">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-(--muted)">
            Recently added products will appear here.
          </p>
        )}
      </section>

      <section className="border-y border-border bg-(--surface) py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
                Popular right now
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                Trending products
              </h2>
            </div>
            <Flame className="text-accent" />
          </div>
          {catalogLoading ? (
            <p className="text-sm text-(--muted)">Loading products...</p>
          ) : catalogError ? (
            <p role="alert" className="text-sm text-accent">
              {catalogError}
            </p>
          ) : products.length ? (
            <div
              ref={trendingScrollerRef}
              className={`overflow-x-auto pb-5 ${trendingMarqueePaused || shouldReduceMotion ? "snap-x" : "snap-none"}`}
              onScroll={(event) => handleTrendingScroll(event.currentTarget)}
              onPointerDownCapture={() => {
                trendingPointerDownRef.current = true;
                pauseTrendingMarquee();
              }}
              onWheel={() => {
                pauseTrendingMarquee();
                scheduleTrendingMarqueeResume();
              }}
            >
              <div
                ref={trendingTrackRef}
                className="flex w-max"
              >
                {[0, 1].map((copyIndex) => (
                  <div
                    key={copyIndex}
                    className="flex shrink-0 gap-5 pr-5"
                    aria-hidden={copyIndex === 1}
                  >
                    {products.slice(0, 8).map((product, index) => (
                      <article
                        key={product._id}
                        className="relative min-w-70 snap-start overflow-hidden rounded-xl border border-border bg-background sm:min-w-85"
                      >
                        <span className="pointer-events-none absolute -left-2 -top-5 z-10 text-8xl font-bold text-white/10">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="relative aspect-4/3">
                          <MarketplaceImage
                            src={getMediaUrl(product.thumbnail)}
                            alt={product.name}
                            fill
                            sizes="340px"
                            className="object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold">{product.name}</h3>
                          <p className="mt-1 text-xs text-(--muted)">
                            {product.totalSales ?? 0} sales
                          </p>
                          <div className="mt-3 h-1 overflow-hidden rounded-full bg-(--surface-2)">
                            <div
                              className="h-full rounded-full bg-accent"
                              style={{
                                width: `${Math.min(product.totalSales ?? 0, 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-(--muted)">No trending products yet.</p>
          )}
        </div>
      </section>

      <section ref={categorySectionRef} className="mx-auto max-w-7xl bg-(--background) px-4 py-16 md:py-24">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
            Explore by type
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Find your category
          </h2>
        </div>
        {categoriesLoading ? (
          <p className="text-sm text-(--muted)">Loading categories...</p>
        ) : categoryError ? (
          <p role="alert" className="text-sm text-accent">
            {categoryError}
          </p>
        ) : categories.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ name, thumbnail, count }, index) => (
              <motion.div
                key={name}
                initial="hidden"
                animate={shouldReduceMotion || categoriesVisible ? "visible" : "hidden"}
                variants={{
                  hidden: {
                    opacity: 0,
                    ...categoryEntranceOffsets[index % categoryEntranceOffsets.length],
                  },
                  visible: { opacity: 1, x: 0, y: 0, rotate: 0 },
                }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 1.8,
                  ease: [0.3, 1.3, 0.5, 1],
                }}
              >
                <Link
                  href={`/explore?category=${encodeURIComponent(name)}`}
                  className="group relative block aspect-4/3 overflow-hidden rounded-xl border border-border"
                >
                  <MarketplaceImage
                    src={thumbnail}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.045]"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-white">
                    <div>
                      <h3 className="font-semibold">{name}</h3>
                      <p className="mt-2 text-xs text-white/60">
                        {count} products
                      </p>
                    </div>
                    <ArrowUpRight
                      className="translate-y-2 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"
                      size={18}
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-(--muted)">
            No categories available yet.
          </p>
        )}
      </section>

      <section className="mx-auto max-w-7xl bg-(--background) px-4 py-16 md:py-24">
        <div className="mb-9 text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
            People behind the pixels
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Featured creators
          </h2>
        </div>
        {catalogLoading ? (
          <p className="text-center text-sm text-(--muted)">
            Loading creators...
          </p>
        ) : catalogError ? (
          <p role="alert" className="text-center text-sm text-accent">
            {catalogError}
          </p>
        ) : creators.length ? (
          <div className="flex flex-wrap justify-center gap-8 md:gap-14">
            {creators.map((product) => (
              <div
                key={product.sellerId ?? product.sellerName}
                className="group text-center"
              >
                <div className="relative mx-auto size-20 overflow-hidden rounded-full border border-border p-1 transition group-hover:border-accent group-hover:shadow-[0_0_24px_var(--accent-glow)]">
                  {product.seller?.image ? (
                    <MarketplaceImage
                      src={getMediaUrl(product.seller.image)}
                      alt={product.sellerName ?? "Creator"}
                      fill
                      sizes="80px"
                      className="rounded-full object-cover p-1"
                    />
                  ) : (
                    <div className="grid size-full place-items-center rounded-full bg-(--surface-2) text-xl font-bold">
                      {product.sellerName?.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold">
                  {product.sellerName}
                </p>
                <p className="mt-1 text-xs text-(--muted)">
                  Independent creator
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-(--muted)">
            No creators available yet.
          </p>
        )}
      </section>

      <section className="border-y border-border bg-(--surface) py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-9 text-center">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
              Made for your workflow
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Why choose CreoNest
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [
                LockKeyhole,
                "Secure checkout",
                "Protected transactions from checkout to download.",
              ],
              [
                Zap,
                "Instant access",
                "Get your files as soon as your purchase is complete.",
              ],
              [
                WandSparkles,
                "Creator quality",
                "Independent work selected for craft and usefulness.",
              ],
              [
                Sparkles,
                "Built for makers",
                "Tools and inspiration for every stage of your process.",
              ],
            ].map(([Icon, title, description]) => {
              const FeatureIcon = Icon as typeof LockKeyhole;
              return (
                <motion.article
                  key={String(title)}
                  whileInView={{ opacity: 1, y: 0 }}
                  initial={{ opacity: 0, y: 12 }}
                  viewport={{ once: true }}
                  className="rounded-xl border border-border bg-background p-5 transition hover:border-accent hover:shadow-[0_8px_24px_var(--accent-glow)]"
                >
                  <FeatureIcon size={20} className="text-accent" />
                  <h3 className="mt-5 font-semibold">{String(title)}</h3>
                  <p className="mt-2 text-sm leading-6 text-(--muted)">
                    {String(description)}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="editorial-notes relative isolate overflow-hidden border-y border-border bg-(--surface)">
        <div className="pointer-events-none absolute -left-24 top-16 size-80 rounded-full bg-(--accent)/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:py-20 lg:min-h-190 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:gap-14 lg:py-24">
          <div className="relative z-10 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-accent">
              CreoNest Studio · Editorial
            </p>
            <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              A closer look at{" "}
              <span className="text-accent">what we create.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-(--muted)">
              Short notes from our catalog editors on the ideas behind each
              pick. These are studio opinions, not customer testimonials.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/explore"
                className="brutal-button inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm"
              >
                Explore the catalog <ArrowRight size={16} />
              </Link>
              <span className="text-xs text-(--muted)">
                {editorialLoading
                  ? "Loading notes..."
                  : editorialError
                    ? "Notes unavailable"
                    : `${editorialNotes.length} studio notes`}
              </span>
            </div>
          </div>

          {editorialLoading ? (
            <p className="text-sm text-(--muted)">
              Loading studio notes...
            </p>
          ) : editorialError ? (
            <p role="alert" className="text-sm text-accent">
              {editorialError}
            </p>
          ) : editorialNotes.length ? (
            <div className="group relative min-w-0">
              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-linear-to-b from-(--surface) to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-linear-to-t from-(--surface) to-transparent" />

              <div className="overflow-hidden md:hidden">
                <div
                  className="flex w-max animate-editorial-scroll-left motion-reduce:animate-none group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
                  aria-hidden="true"
                >
                  {[...editorialNotes, ...editorialNotes].map((note, index) => (
                    <div
                      key={`${note._id}-mobile-${index}`}
                      className="w-[82vw] max-w-85 shrink-0 pr-4"
                    >
                      <EditorialNoteCard note={note} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="hidden h-170 grid-cols-3 gap-3 overflow-hidden md:grid lg:gap-4">
                {editorialColumns.map((column, index) => {
                  const repeatedColumn = column;
                  const direction =
                    index === 1
                      ? "animate-editorial-scroll-down"
                      : "animate-editorial-scroll-up";
                  const animationDelay = [
                    "[animation-delay:0s]",
                    "[animation-delay:-11s]",
                    "[animation-delay:-22s]",
                  ][index];
                  return (
                    <div
                      key={index}
                      className={`overflow-hidden ${index === 1 ? "pt-12" : index === 2 ? "pt-24" : ""}`}
                    >
                      <div
                        className={`flex flex-col ${direction} ${animationDelay} motion-reduce:animate-none group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]`}
                        aria-hidden="true"
                      >
                        {[0, 1].map((set) => (
                          <div
                            key={set}
                            className="flex flex-col gap-3 pb-3 lg:gap-4 lg:pb-4"
                          >
                            {repeatedColumn.map((note, noteIndex) => (
                              <EditorialNoteCard
                                key={`${note._id}-${set}-${noteIndex}`}
                                note={note}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <ul
                className="sr-only"
                aria-label="CreoNest Studio editorial notes"
              >
                {editorialNotes.map((note) => (
                  <li key={note._id}>
                    {note.productName}: {note.comment}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-(--muted)">
              Studio notes will appear here. Customer reviews are shown after
              verified purchases.
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl bg-(--background) px-4 py-16 md:py-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
            Simple by design
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            How it works
          </h2>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            ["01", "Discover", "Find the right resource for your project."],
            ["02", "Purchase", "Check out securely and get instant access."],
            ["03", "Create", "Bring your next idea to life."],
          ].map(([number, title, description], index) => (
            <div
              key={number}
              className="relative rounded-xl border border-border bg-(--surface) p-6"
            >
              <span className="text-sm font-semibold text-accent">
                {number}
              </span>
              <h3 className="mt-4 text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-(--muted)">
                {description}
              </p>
              {index < 2 ? (
                <span className="absolute -right-5 top-1/2 hidden h-px w-10 bg-border md:block" />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="relative isolate overflow-hidden py-20 md:py-28">
        <Image
          src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2200&q=85"
          alt=""
          fill
          sizes="100vw"
          className="absolute -z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-(--accent)/90 to-black/75" />
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 px-4 text-white md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-white/70">
              For independent makers
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight md:text-5xl">
              Your work deserves a wider audience.
            </h2>
            <p className="mt-4 max-w-xl text-white/75">
              Share what you make with a community ready to build with it.
            </p>
          </div>
          <Link
            href="/become-a-seller"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-white/90"
          >
            Become a seller <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
