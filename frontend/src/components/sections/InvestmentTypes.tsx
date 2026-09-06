
import { SectionHeading } from "../ui/SectionHeading";

const TYPES = [
  {
    title: "شمش نقره",
    text: "گزینه‌ای مستقیم برای سرمایه‌گذاری بر پایه وزن و خلوص، مناسب نگهداری بلندمدت.",
    tag: "بلندمدت",
    accent: "violet",
  },
  {
    title: "ساچمه نقره",
    text: "انتخابی منعطف برای سرمایه‌گذاری بر پایه وزن و خلوص، مناسب برای خرید تدریجی و مدیریت بهتر حجم سرمایه.",
    tag: "میان‌مدت",
    accent: "sky",
  },
  {
    title: "زیورآلات نقره",
    text: "ارزش زیبایی‌شناسی در کنار ارزش فلزی؛ انتخابی برای استفاده روزمره و هدیه.",
    tag: "کاربردی",
    accent: "amber",
  },
];

const ACCENTS = {
  violet: {
    bar: "bg-violet-400",
    glow: "bg-violet-500/10",
    border: "hover:border-violet-300/30",
    tag: "border-violet-300/20 bg-violet-400/5 text-violet-200",
    title: "group-hover:text-violet-200",
  },
  sky: {
    bar: "bg-sky-400",
    glow: "bg-sky-500/10",
    border: "hover:border-sky-300/30",
    tag: "border-sky-300/20 bg-sky-400/5 text-sky-200",
    title: "group-hover:text-sky-200",
  },
  amber: {
    bar: "bg-amber-400",
    glow: "bg-amber-500/10",
    border: "hover:border-amber-300/30",
    tag: "border-amber-300/20 bg-amber-400/5 text-amber-200",
    title: "group-hover:text-amber-200",
  },
};

export function InvestmentTypes() {
  return (
    <section
      id="investment"
      className="relative overflow-hidden bg-ink-950 py-16 sm:py-20"
    >
      <div className="pointer-events-none absolute left-1/4 top-0 h-72 w-72 rounded-full bg-violet-500/[0.025] blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 bottom-0 h-72 w-72 rounded-full bg-sky-500/[0.025] blur-3xl" />

      <div className="container-fs relative">
        <SectionHeading
          eyebrow="راهنمای سرمایه‌گذاری"
          title="مسیر متناسب با هدف شما"
          description="بسته به افق زمانی و هدف شما، انواع مختلف نقره می‌توانند گزینه مناسبی باشند."
        />

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {TYPES.map((type) => {
            const accent =
              ACCENTS[type.accent as keyof typeof ACCENTS];

            return (
              <article
                key={type.title}
                className={`group relative flex h-full min-h-[300px] overflow-hidden rounded-3xl border border-silver-300/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-7 shadow-[0_20px_60px_rgba(0,0,0,0.2)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:p-8 ${accent.border}`}
              >
                <div
                  className={`pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${accent.glow}`}
                />

                <div
                  className={`absolute right-0 top-8 h-14 w-1 rounded-l-full transition-all duration-500 group-hover:h-24 ${accent.bar}`}
                />

                <div className="relative flex w-full flex-1 flex-col pr-5">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`rounded-full border px-3 py-1.5 text-[11px] transition-all duration-300 ${accent.tag}`}
                    >
                      {type.tag}
                    </div>

                    <div
                      className={`h-1.5 w-1.5 rounded-full opacity-60 transition-all duration-500 group-hover:scale-150 group-hover:opacity-100 ${accent.bar}`}
                    />
                  </div>

                  <div className="mt-7">
                    <h3
                      className={`mb-4 text-xl font-bold text-silver-50 transition-colors duration-300 ${accent.title}`}
                    >
                      {type.title}
                    </h3>

                    <p className="text-sm leading-8 text-silver-500 transition-colors duration-300 group-hover:text-silver-300">
                      {type.text}
                    </p>
                  </div>

                  <div className="mt-auto pt-8">
                    <div className="h-px w-full bg-silver-300/10 transition-all duration-500 group-hover:bg-silver-200/20" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-6 text-silver-600">
          اطلاعات فوق صرفاً جنبه آموزشی و معرفی دارد و توصیه مالی محسوب
          نمی‌شود. پیش از هر تصمیم سرمایه‌گذاری با کارشناسان ما مشورت کنید.
        </p>
      </div>
    </section>
  );
}
