import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { CommandPalette } from "@/components/shared/command-palette";
import { PixelBot } from "@/components/shared/pixelbot";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <CommandPalette />
      <PixelBot />
    </>
  );
}
