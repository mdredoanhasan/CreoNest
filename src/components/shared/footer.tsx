import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { BrandIcon } from "@/components/shared/brand-icon";

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/197bcvBsLy/",
    icon: FaFacebookF,
  },
  { name: "X", href: "https://x.com", icon: FaXTwitter },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/in/md-redoan-hasan",
    icon: FaLinkedinIn,
  },
  { name: "GitHub", href: "https://github.com/mdredoanhasan", icon: FaGithub },
  {
    name: "Instagram",
    href: "https://www.instagram.com/mdredoan_hasan/",
    icon: FaInstagram,
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-(--surface)">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <BrandIcon size={32} className="size-8 rounded-md" />
            PixelMart
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-6 text-(--muted)">
            A marketplace for thoughtfully made digital products and the people
            behind them.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Marketplace</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-(--muted)">
            <Link className="hover:text-foreground" href="/explore">
              Explore products
            </Link>
            <Link className="hover:text-foreground" href="/become-a-seller">
              Become a seller
            </Link>
            <Link className="hover:text-foreground" href="/about">
              About PixelMart
            </Link>
          </div>
        </div>
        <div>
          <h3 className="font-semibold">Support</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--muted)]">
            <Link className="hover:text-[var(--text)]" href="/contact">
              Contact
            </Link>
            <Link className="hover:text-[var(--text)]" href="/privacy-policy">
              Privacy Policy
            </Link>
            <Link className="hover:text-[var(--text)]" href="/terms">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
        <div>
          <h3 className="font-semibold">Get in touch</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--muted)]">
            <a
              href="mailto:redoanhasan02@gmail.com"
              className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]"
            >
              <Mail size={16} aria-hidden="true" /> redoanhasan02@gmail.com
            </a>
            <a
              href="tel:+8801714701219"
              className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]"
            >
              <Phone size={16} aria-hidden="true" /> +880 1714701219
            </a>
            <a
              href="https://maps.google.com/?q=Mirpur%201%2C%20Dhaka%2C%20Bangladesh"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]"
            >
              <MapPin size={16} aria-hidden="true" /> Mirpur 1, Dhaka,
              Bangladesh
            </a>
          </div>
          <div className="mt-5 flex items-center gap-2">
            {socialLinks.map(({ name, href, icon: Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit PixelMart on ${name}`}
                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition duration-200 hover:-translate-y-1 hover:border-[#FB3C29] hover:text-[#FB3C29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB3C29]"
              >
                <Icon size={17} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--border)] px-4 py-5 text-center text-xs text-[var(--muted)]">
        © 2026 PixelMart. All rights reserved.
      </div>
    </footer>
  );
}
