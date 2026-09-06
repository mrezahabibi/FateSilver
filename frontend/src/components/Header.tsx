import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "خانه" },
  { to: "/products", label: "محصولات نقره" },
  { to: "/market", label: "قیمت لحظه‌ای" },
  { to: "/news", label: "اخبار و مقالات" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس با ما" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-950/85 backdrop-blur-xl">
      <div className="container-fs flex h-20 items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3"
        >
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-silver-300/20 bg-silver-300/10 shadow-silver transition group-hover:border-silver-300/40">
         <img
            src="/images/logo/logo.png"
             alt="FateSilver Logo"
            className="h-full w-full object-contain"
           />
        </div>  

          <div className="hidden sm:block">
            <div className="text-lg font-bold tracking-wide text-silver-50">
              FateSilver
            </div>
            <div className="text-[9px] tracking-[0.25em] text-silver-500">
              SILVER SPECIALIST
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative py-2 text-sm transition-colors ${
                  isActive
                    ? "text-silver-50"
                    : "text-silver-400 hover:text-silver-100"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}

                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-1 mx-auto h-px bg-silver-300" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop CTA */}
        <Link
          to="/contact"
          className="hidden rounded-full border border-silver-300/60 bg-silver-300/5 px-5 py-2.5 text-sm font-medium text-silver-100 transition hover:bg-silver-300 hover:text-ink-950 sm:inline-flex"
        >
          درخواست مشاوره
        </Link>

        {/* Mobile Button */}
        <button
          type="button"
          aria-label="باز کردن منو"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((previous) => !previous)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-silver-100 transition hover:border-silver-300/30 hover:bg-white/10 lg:hidden"
        >
          <span className="relative block h-5 w-5">
            <span
              className={`absolute left-0 top-1/2 h-px w-5 bg-current transition ${
                mobileOpen
                  ? "rotate-45"
                  : "-translate-y-2"
              }`}
            />

            <span
              className={`absolute left-0 top-1/2 h-px w-5 bg-current transition ${
                mobileOpen
                  ? "opacity-0"
                  : "opacity-100"
              }`}
            />

            <span
              className={`absolute left-0 top-1/2 h-px w-5 bg-current transition ${
                mobileOpen
                  ? "-rotate-45"
                  : "translate-y-2"
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`overflow-hidden border-t border-white/10 transition-all duration-300 lg:hidden ${
          mobileOpen
            ? "max-h-[500px] opacity-100"
            : "max-h-0 opacity-0"
        }`}
      >
        <nav className="container-fs flex flex-col gap-1 py-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-silver-300/10 text-silver-50"
                    : "text-silver-400 hover:bg-white/5 hover:text-silver-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="mt-2 rounded-xl bg-silver-300 px-4 py-3 text-center text-sm font-semibold text-ink-950 transition hover:bg-silver-200"
          >
            درخواست مشاوره
          </Link>
        </nav>
      </div>
    </header>
  );
}