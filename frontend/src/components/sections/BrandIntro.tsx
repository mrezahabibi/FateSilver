export function BrandIntro() {
  return (
    <section
      id="brand"
      dir="rtl"
      className="relative overflow-hidden bg-ink-950 py-20 sm:py-24"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -right-40 top-20 h-80 w-80 rounded-full bg-silver-300/5 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 bottom-10 h-72 w-72 rounded-full bg-silver-100/5 blur-[120px]" />

      <div className="container-fs relative z-10">

        {/* Heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <span className="heading-eyebrow">
            درباره FateSilver
          </span>

          <h2 className="heading-title mt-3">
            اعتماد، کیفیت و تخصص
            <span className="text-sheen"> در کنار نقره </span>
          </h2>

          <p className="mt-6 text-sm leading-8 text-silver-400 sm:text-base">
            FateSilver با هدف ایجاد یک مرجع تخصصی برای شناخت، انتخاب و
            مشاوره در حوزه نقره شکل گرفته است؛ جایی که کیفیت، اصالت و
            دانش تخصصی در کنار هم قرار می‌گیرند.
          </p>
        </div>

        {/* Main content */}
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.15fr_0.85fr]">

          {/* Story */}
          <div className="card-surface relative overflow-hidden p-7 sm:p-9">
            <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-silver-300/5 blur-3xl" />

            <div className="relative">
              <span className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-silver-300/20 bg-white/5 text-sm font-bold text-silver-200">
                FS
              </span>

              <h3 className="mb-5 text-xl font-bold text-silver-50">
                روایت FateSilver
              </h3>

              <p className="text-sm leading-8 text-silver-400 sm:text-base">
                FateSilver با نگاه تخصصی به بازار نقره، تلاش می‌کند
                اطلاعات قابل اعتماد و انتخاب‌های باکیفیت را در اختیار
                علاقه‌مندان و سرمایه‌گذاران قرار دهد.
              </p>

              <p className="mt-4 text-sm leading-8 text-silver-400 sm:text-base">
                ما صرفاً یک فروشگاه اینترنتی نیستیم؛ هدف ما معرفی
                محصولات، ارائه اطلاعات شفاف و همراهی با شما برای
                انتخاب آگاهانه در بازار نقره است.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-silver-300">
                  اصالت کالا
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-silver-300">
                  شفافیت
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-silver-300">
                  مشاوره تخصصی
                </span>
              </div>
            </div>
          </div>

          {/* Pillars */}
          <div className="grid gap-4">
            <div className="card-surface group p-6 transition-all duration-300 hover:-translate-y-1 hover:border-silver-300/30">
              <div className="mb-4 flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-silver-300/30 text-sm font-bold text-silver-200">
                  01
                </span>

                <h3 className="font-semibold text-silver-50">
                  اصالت تضمین‌شده
                </h3>
              </div>

              <p className="text-sm leading-7 text-silver-500">
                هر محصول با مشخصات شفاف و اطلاعات دقیق درباره عیار،
                وزن و ویژگی‌های آن معرفی می‌شود.
              </p>
            </div>

            <div className="card-surface group p-6 transition-all duration-300 hover:-translate-y-1 hover:border-silver-300/30">
              <div className="mb-4 flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-silver-300/30 text-sm font-bold text-silver-200">
                  02
                </span>

                <h3 className="font-semibold text-silver-50">
                  انتخاب متفاوت
                </h3>
              </div>

              <p className="text-sm leading-7 text-silver-500">
                مجموعه‌ای منتخب از محصولات نقره با تمرکز بر کیفیت،
                طراحی و ارزش واقعی هر قطعه.
              </p>
            </div>

            <div className="card-surface group p-6 transition-all duration-300 hover:-translate-y-1 hover:border-silver-300/30">
              <div className="mb-4 flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-silver-300/30 text-sm font-bold text-silver-200">
                  03
                </span>

                <h3 className="font-semibold text-silver-50">
                  مشاوره تخصصی
                </h3>
              </div>

              <p className="text-sm leading-7 text-silver-500">
                اگر برای انتخاب محصول یا مسیر سرمایه‌گذاری در نقره
                نیاز به راهنمایی دارید، کارشناسان FateSilver همراه شما هستند.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
