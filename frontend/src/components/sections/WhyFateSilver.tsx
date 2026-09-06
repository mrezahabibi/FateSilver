import { SectionHeading } from "../ui/SectionHeading";

const FEATURES = [
  {
    icon: "◆",
    title: "خلوص و عیار استاندارد",
    text: "محصولات نقره با عیارهای معتبر و مشخصات شفاف، مناسب برای خرید مطمئن.",
  },
  {
    icon: "◇",
    title: "شفافیت کامل",
    text: "اطلاعات دقیق وزن، عیار، مشخصات و شرایط هر محصول در اختیار شماست.",
  },
  {
    icon: "✦",
    title: "انتخاب تخصصی",
    text: "مجموعه‌ای از محصولات منتخب نقره با تمرکز بر کیفیت و ارزش واقعی.",
  },
  {
    icon: "◎",
    title: "مشاوره سرمایه‌گذاری",
    text: "راهنمایی تخصصی برای انتخاب نوع مناسب نقره متناسب با هدف و بودجه شما.",
  },
  {
    icon: "◈",
    title: "پشتیبانی همراه شما",
    text: "برای پرسش‌های شما قبل و بعد از انتخاب، تیم FateSilver در کنار شماست.",
  },
  {
    icon: "★",
    title: "اعتماد و اعتبار",
    text: "تلاش ما ایجاد یک تجربه حرفه‌ای، شفاف و قابل اعتماد در بازار نقره است.",
  },
];

export function WhyFateSilver() {
  return (
    <section id="why" className="relative bg-ink-900/40 pt-8 pb-24 sm:pt-12 sm:pb-32">
      {/* Ambient light */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-silver-300/5 blur-[120px]" />

      <div className="container-fs relative z-10">

        {/* Section heading */}
        <div className="mb-12">
          <SectionHeading
            eyebrow="مزیت‌های ما"
            title="چرا فیت‌سیلور را انتخاب کنید؟"
            description="ترکیبی از دانش تخصصی، شفافیت و طراحی متمایز که تجربه‌ای متفاوت از دنیای نقره می‌سازد."
          />
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <article
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-950/70 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-silver-300/30 hover:bg-ink-950"
            >
              {/* Card glow */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-silver-300/5 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />

              <div className="relative z-10">

                {/* Number */}
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-xs tracking-[0.25em] text-silver-600">
                    0{index + 1}
                  </span>

                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-silver-300/20 bg-white/[0.03] text-lg text-silver-200 transition-all duration-300 group-hover:border-silver-300/40 group-hover:bg-silver-sheen group-hover:text-ink-950">
                    {feature.icon}
                  </span>
                </div>

                <h3 className="mb-3 text-lg font-bold text-silver-50">
                  {feature.title}
                </h3>

                <p className="text-sm leading-7 text-silver-500">
                  {feature.text}
                </p>

                {/* Bottom line */}
                <div className="mt-6 h-px w-10 bg-silver-300/20 transition-all duration-300 group-hover:w-20 group-hover:bg-silver-300/50" />
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}
