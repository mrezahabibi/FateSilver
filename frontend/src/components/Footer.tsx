import { Link } from "react-router-dom";

const FOOTER_LINKS = [
  { to: "/", label: "خانه" },
  { to: "/products", label: "محصولات نقره" },
  { to: "/market", label: "بازار و قیمت‌ها" },
  { to: "/news", label: "اخبار و مقالات" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس با ما" },
];

const CONTACT_QR_DATA = `
FateSilver
وب‌سایت: https://fatesilver.ir
موبایل: +989199047554
ایمیل: info@fatesilver.ir
تلگرام: https://t.me/FateSilverGroup
پشتیبانی تلگرام: https://t.me/fatesilversupport
آدرس: تهران - بلوار فردوس غرب - خیابان ورزی جنوبی - نبش پانزدهم غربی - پلاک 26 - ساختمان کوروش - طبقه 4 - واحد 14
`;

export default function Footer() {
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&data=${encodeURIComponent(
    CONTACT_QR_DATA
  )}`;

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/10 bg-ink-950">
      <div className="pointer-events-none absolute inset-0 bg-radial-glow opacity-30" />

      <div className="container-fs relative z-10 py-14 sm:py-16">
        <div className="grid gap-x-10 gap-y-12 sm:gap-x-12 lg:grid-cols-[1.5fr_0.8fr_1fr_0.9fr] lg:gap-x-14">

          {/* Brand */}
          <div>
        <Link
             to="/"
             className="inline-flex items-center gap-3 text-2xl font-black tracking-wide text-silver-50"
>
          <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-silver-300/30 bg-white/5">
            <img
               src="/images/logo/logo.png"
               alt="FateSilver Logo"
               className="h-full w-full object-contain"
               />
          </span>

  <span>
    Fate<span className="text-sheen">Silver</span>
  </span>
        </Link>

            <p className="mt-5 max-w-md text-sm leading-8 text-silver-500">
              فیت‌سیلور؛ مرجعی برای شناخت، انتخاب و مشاوره تخصصی
              در حوزه نقره، با تمرکز بر اصالت، کیفیت و نگاه حرفه‌ای
              به بازار فلزات ارزشمند.
            </p>

            {/* Consultation Button */}
            <Link
              to="/contact"
              className="btn-primary mt-6 inline-flex items-center gap-2"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 3a7 7 0 0 0-7 7v2a4 4 0 0 0 4 4h1v-6H7v-1a5 5 0 0 1 10 0v1h-3v6h1a4 4 0 0 0 4-4v-2a7 7 0 0 0-7-7Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10 19h4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>

              درخواست مشاوره
            </Link>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-silver-100">
              دسترسی سریع
            </h3>

            <nav className="space-y-3">
              {FOOTER_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block text-sm text-silver-500 transition hover:text-silver-100"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Telegram */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-silver-100">
              ارتباط با ما
            </h3>

            <div className="space-y-4">
              <a
                href="https://t.me/FateSilverGroup"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 text-sm text-silver-400 transition hover:text-silver-100"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 transition group-hover:border-silver-300/40 group-hover:bg-white/10">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M21.5 4.5 18.3 19.6c-.24 1.07-.87 1.34-1.77.84l-4.86-3.58-2.35 2.26c-.26.26-.48.48-.98.48l.35-4.95 9.02-8.15c.39-.35-.09-.55-.61-.2L6 12.96l-4.72-1.48c-1.03-.32-1.05-1.03.22-1.52L19.94 3.2c.86-.32 1.62.2 1.56 1.3Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>

                <span>
                  <span className="block text-xs text-silver-600">
                    کانال تلگرام
                  </span>
                  <span className="mt-1 block">
                    @FateSilverGroup
                  </span>
                </span>
              </a>

              <a
                href="https://t.me/fatesilversupport"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 text-sm text-silver-400 transition hover:text-silver-100"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 transition group-hover:border-silver-300/40 group-hover:bg-white/10">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M21.5 4.5 18.3 19.6c-.24 1.07-.87 1.34-1.77.84l-4.86-3.58-2.35 2.26c-.26.26-.48.48-.98.48l.35-4.95 9.02-8.15c.39-.35-.09-.55-.61-.2L6 12.96l-4.72-1.48c-1.03-.32-1.05-1.03.22-1.52L19.94 3.2c.86-.32 1.62.2 1.56 1.3Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>

                <span>
                  <span className="block text-xs text-silver-600">
                    پشتیبانی تلگرام
                  </span>
                  <span className="mt-1 block">
                    @fatesilversupport
                  </span>
                </span>
              </a>
            </div>
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-start lg:items-center">
            <h3 className="mb-5 text-sm font-bold text-silver-100">
              راه‌های ارتباطی
            </h3>

            <div className="rounded-2xl border border-white/10 bg-white p-3 shadow-lg">
              <img
                src={qrCodeUrl}
                alt="QR Code - FateSilver Contact"
                width="180"
                height="180"
                className="block h-[180px] w-[180px]"
              />
            </div>

            <p className="mt-3 text-center text-xs leading-6 text-silver-600">
              برای مشاهده اطلاعات تماس
              <br />
              اسکن کنید
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs leading-6 text-silver-600 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} FateSilver — تمامی حقوق محفوظ است.
          </p>

          <p className="max-w-2xl md:text-left">
            این وب‌سایت صرفاً جهت معرفی و اطلاع‌رسانی محصولات نقره است
            و امکان خرید آنلاین ندارد.
          </p>
        </div>
      </div>
    </footer>
  );
}