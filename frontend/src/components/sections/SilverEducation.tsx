import { SectionHeading } from "../ui/SectionHeading";

const TOPICS = [
  {
    title: "عیار نقره چیست؟",
    text: "عیار میزان خلوص نقره را مشخص می‌کند. نقره ۹۹۹ خلوص بسیار بالایی دارد و بیشتر برای شمش و سرمایه‌گذاری استفاده می‌شود، در حالی که نقره ۹۲۵ کاربرد بیشتری در زیورآلات دارد.",
    accent: "violet",
  },
  {
    title: "چگونه نقره اصل را تشخیص دهیم؟",
    text: "مهر عیار، فاکتور معتبر و خرید از فروشنده قابل اعتماد از مهم‌ترین روش‌های بررسی اصالت نقره هستند. برای اطمینان بیشتر می‌توان از آزمایش‌های تخصصی خلوص استفاده کرد.",
    accent: "blue",
  },
  {
    title: "نگهداری صحیح نقره",
    text: "نقره در تماس با هوا و رطوبت به مرور تیره می‌شود. نگهداری در محیط خشک و دور از مواد شیمیایی به حفظ درخشندگی و ظاهر آن کمک می‌کند.",
    accent: "emerald",
  },
  {
    title: "شمش نقره یا زیورآلات؟",
    text: "شمش نقره معمولاً با هدف سرمایه‌گذاری و با وزن و عیار مشخص خریداری می‌شود. زیورآلات علاوه بر ارزش نقره، ارزش طراحی و ساخت نیز دارند.",
    accent: "amber",
  },
];

const ACCENTS = {
  violet: {
    bar: "bg-violet-400",
    glow: "bg-violet-500/10",
    border: "hover:border-violet-300/30",
    title: "group-hover:text-violet-200",
  },
  blue: {
    bar: "bg-sky-400",
    glow: "bg-sky-500/10",
    border: "hover:border-sky-300/30",
    title: "group-hover:text-sky-200",
  },
  emerald: {
    bar: "bg-emerald-400",
    glow: "bg-emerald-500/10",
    border: "hover:border-emerald-300/30",
    title: "group-hover:text-emerald-200",
  },
  amber: {
    bar: "bg-amber-400",
    glow: "bg-amber-500/10",
    border: "hover:border-amber-300/30",
    title: "group-hover:text-amber-200",
  },
};

export function SilverEducation() {
  return (
    <section
      id="education"
      className="relative overflow-hidden bg-ink-900/40 py-16 sm:py-20"
    >
      <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-violet-500/[0.03] blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-sky-500/[0.03] blur-3xl" />

      <div className="container-fs relative">
        <SectionHeading
          eyebrow="مرکز آموزش"
          title="آنچه باید درباره نقره بدانید"
          description="پیش از هر تصمیمی، شناخت کافی داشته باشید. راهنمای مختصر FateSilver را مطالعه کنید."
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {TOPICS.map((topic) => {
            const accent =
              ACCENTS[topic.accent as keyof typeof ACCENTS];

            return (
              <article
                key={topic.title}
                className={`group relative overflow-hidden rounded-3xl border border-silver-300/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-7 shadow-[0_20px_60px_rgba(0,0,0,0.18)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_25px_70px_rgba(0,0,0,0.3)] sm:p-8 ${accent.border}`}
              >
                <div
                  className={`pointer-events-none absolute -right-24 -top-24 h-48 w-48 rounded-full blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${accent.glow}`}
                />

                <div
                  className={`absolute right-0 top-8 h-16 w-1 rounded-l-full transition-all duration-500 group-hover:h-24 ${accent.bar}`}
                />

                <div className="relative pr-5">
                  <div className="mb-7 flex items-center">
                    <div
                      className={`h-1 w-12 rounded-full opacity-70 transition-all duration-500 group-hover:w-20 group-hover:opacity-100 ${accent.bar}`}
                    />
                  </div>

                  <h3
                    className={`mb-4 text-xl font-bold text-silver-50 transition-colors duration-300 ${accent.title}`}
                  >
                    {topic.title}
                  </h3>

                  <p className="text-sm leading-8 text-silver-500 transition-colors duration-300 group-hover:text-silver-300">
                    {topic.text}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}