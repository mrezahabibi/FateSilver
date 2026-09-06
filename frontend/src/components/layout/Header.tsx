import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "#brand", label: "درباره ما" },
  { href: "#why", label: "چرا فیت‌سیلور" },
  { href: "#products", label: "محصولات" },
  { href: "#education", label: "آموزش نقره" },
  { href: "#investment", label: "سرمایه‌گذاری" },
  { href: "#market", label: "بازار نقره" },
  { href: "#news", label: "اخبار" },
  { href: "#contact", label: "تماس با ما" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-white/10 bg-ink-950/85 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="container-fs flex h-20 items-center justify-between">
        <a href="#top" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-silver-300/40 bg-silver-sheen bg-[length:200%_auto] text-base font-bold text-ink-950 animate-shimmer">
            FS
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-wide text-silver-50">
              فیت‌سیلور
            </span>
            <span className="text-[10px] tracking-[0.3em] text-silver-500">
              FATESILVER
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-silver-300 transition-colors hover:text-silver-50"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button className="btn-secondary px-5 py-2 text-xs">ورود</button>
          <button className="btn-primary px-5 py-2 text-xs">ثبت‌نام</button>
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="منوی موبایل"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-silver-200 lg:hidden"
        >
          <span className="relative block h-3.5 w-5">
            <span
              className={`absolute right-0 top-0 h-[1.5px] w-full bg-current transition-transform ${
                mobileOpen ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute right-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current transition-opacity ${
                mobileOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute bottom-0 right-0 h-[1.5px] w-full bg-current transition-transform ${
                mobileOpen ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-ink-950/98 px-5 pb-8 pt-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-3 text-sm text-silver-300 transition hover:bg-white/5 hover:text-silver-50"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex gap-3">
            <button className="btn-secondary flex-1 py-2.5 text-xs">ورود</button>
            <button className="btn-primary flex-1 py-2.5 text-xs">ثبت‌نام</button>
          </div>
        </div>
      )}
    </header>
  );
}
