const FOOTER_LINKS = [
  {
    title: "فیت‌سیلور",
    links: [
      { label: "درباره ما", href: "#brand" },
      { label: "چرا فیت‌سیلور", href: "#why" },
      { label: "تماس با ما", href: "#contact" },
    ],
  },
  {
    title: "محصولات",
    links: [
      { label: "شمش نقره", href: "#products" },
      { label: "سکه نقره", href: "#products" },
      { label: "زیورآلات نقره", href: "#products" },
    ],
  },
  {
    title: "منابع",
    links: [
      { label: "آموزش نقره", href: "#education" },
      { label: "انواع سرمایه‌گذاری", href: "#investment" },
      { label: "اخبار بازار", href: "#news" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-ink-950">
      <div className="container-fs grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-silver-300/40 bg-silver-sheen bg-[length:200%_auto] text-base font-bold text-ink-950">
              FS
            </span>
            <span className="text-lg font-bold text-silver-50">فیت‌سیلور</span>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-7 text-silver-500">
            گالری تخصصی نقره؛ معرفی محصولات، آموزش و راهنمای سرمایه‌گذاری در
            فلز نقره. فیت‌سیلور فروشگاه اینترنتی نیست و امکان خرید آنلاین در
            آن وجود ندارد؛ برای استعلام و مشاوره با ما در تماس باشید.
          </p>
        </div>

        {FOOTER_LINKS.map((group) => (
          <div key={group.title}>
            <h4 className="mb-4 text-sm font-semibold text-silver-100">
              {group.title}
            </h4>
            <ul className="space-y-3">
              {group.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-silver-500 transition hover:text-silver-100"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h4 className="mb-4 text-sm font-semibold text-silver-100">
            ارتباط با ما
          </h4>
          <ul className="space-y-3 text-sm text-silver-500">
            <li>تهران، ایران</li>
            <li dir="ltr" className="text-right">
              021-00000000
            </li>
            <li dir="ltr" className="text-right">
              info@fatesilver.example
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <div className="container-fs flex flex-col items-center justify-between gap-3 text-xs text-silver-600 sm:flex-row">
          <p>© {new Date().getFullYear()} فیت‌سیلور. تمامی حقوق محفوظ است.</p>
          <p>این وب‌سایت صرفاً جهت معرفی محصولات و ثبت درخواست است.</p>
        </div>
      </div>
    </footer>
  );
}
