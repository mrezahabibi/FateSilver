export function Hero({ onOpenContact }: { onOpenContact: () => void }) {
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100px-80px)] items-center overflow-hidden bg-ink-950 pt-24"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-radial-glow opacity-80" />

      <div className="pointer-events-none absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-silver-300/10 blur-[120px]" />

      <div className="pointer-events-none absolute -right-24 top-1/4 h-64 w-64 rounded-full bg-silver-100/5 blur-[120px]" />

      <div className="container-fs relative z-10 grid grid-cols-1 items-center gap-10 pb-12 lg:grid-cols-2 lg:gap-14">
        
        {/* Content */}
        <div className="text-center lg:text-right">

          <span className="heading-eyebrow mx-auto lg:mx-0">
            گالری تخصصی نقره
          </span>

          <h1 className="text-4xl font-extrabold leading-[1.3] text-silver-50 sm:text-5xl lg:text-6xl">
            ارزشی که در
            <span className="text-sheen"> درخشش نقره </span>
            برای نسل‌ها باقی می‌ماند
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-silver-400 lg:mx-0">
            فیت‌سیلور با تکیه بر اصالت، خلوص و طراحی، مرجعی برای شناخت،
            انتخاب و مشاوره درباره نقره است؛ از شمش و ساچمه تا زیورآلات خاص.
            مسیر سرمایه‌گذاری هوشمندانه در نقره را با ما آغاز کنید.
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
            <a href="#products" className="btn-primary">
              مشاهده محصولات
            </a>

            <button
              type="button"
              onClick={onOpenContact}
              className="btn-secondary"
            >
              درخواست مشاوره
            </button>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6 lg:mx-0">
            

          </div>
        </div>

        {/* Premium Silver Visual */}
        <div className="relative mx-auto flex h-[360px] w-full max-w-md items-center justify-center lg:h-[440px]">

          {/* Ambient light */}
          <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-silver-300/10 blur-[100px]" />

          {/* Outer frame */}
          <div className="absolute h-64 w-64 rotate-45 rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-ink-800/90 via-ink-900 to-black shadow-[0_0_80px_rgba(255,255,255,0.08)] sm:h-72 sm:w-72">
            <div className="absolute inset-5 rounded-[2rem] border border-white/5" />
          </div>

          {/* Silver core */}
          <div className="absolute flex h-44 w-44 items-center justify-center rounded-full border border-silver-200/30 bg-gradient-to-br from-white via-silver-300 to-silver-500 shadow-[0_0_70px_rgba(204,204,204,0.22)] sm:h-52 sm:w-52">
            
            <div className="absolute inset-3 rounded-full border border-white/30" />

            <span className="relative z-10 text-7xl font-black tracking-tight text-ink-950 sm:text-8xl">
              Ag
            </span>

          </div>

          {/* Decorative details */}
          <div className="absolute right-8 top-12 h-2 w-2 rounded-full bg-silver-200 opacity-70 shadow-[0_0_18px_rgba(255,255,255,0.8)]" />

          <div className="absolute bottom-16 left-8 h-1.5 w-1.5 rounded-full bg-silver-300 opacity-60 shadow-[0_0_14px_rgba(255,255,255,0.7)]" />

          <div className="absolute bottom-8 right-20 h-px w-16 bg-gradient-to-l from-transparent via-silver-300/50 to-transparent" />

        </div>
      </div>

    </section>
  );
}