import {
  Blocks,
  BookOpen,
  Brush,
  CodeXml,
  Image,
  LayoutTemplate,
  Presentation,
} from "lucide-react";

const categories = [
  { name: "Website Templates", icon: LayoutTemplate, iconClass: "text-[#9ca1ab]" },
  { name: "UI Kits", icon: Blocks, iconClass: "text-[#ef7b7b]" },
  { name: "Source Code", icon: CodeXml, iconClass: "text-[#f0a35e]" },
  { name: "Graphics", icon: Image, iconClass: "text-[#5fc9a0]" },
  { name: "Illustrations", icon: Brush, iconClass: "text-[#a78bfa]" },
  { name: "E-books", icon: BookOpen, iconClass: "text-[#5aa7f0]" },
  { name: "Presentation Templates", icon: Presentation, iconClass: "text-[#e879a8]" },
];

export function CategoryMarquee() {
  return (
    <section className="group overflow-hidden rounded-lg bg-[#14161b] py-[14px]" aria-label="Product categories">
      <div className="overflow-hidden motion-reduce:overflow-x-auto">
        <div className="flex w-max gap-8 animate-category-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[false, true].map((duplicate) => (
            <div
              key={duplicate ? "duplicate" : "original"}
              className="flex flex-none items-center gap-8"
              aria-hidden={duplicate}
            >
              {categories.map(({ name, icon: Icon, iconClass }) => (
                <span key={name} className="inline-flex flex-none items-center gap-[9px] whitespace-nowrap text-[13px] font-medium uppercase tracking-[0.16em] text-[#9ca1ab]">
                  <Icon className={`size-[17px] shrink-0 ${iconClass}`} aria-hidden="true" />
                  {name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
