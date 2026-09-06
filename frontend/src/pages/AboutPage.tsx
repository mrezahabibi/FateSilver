export default function AboutPage() {
  return (
    <main className="min-h-screen px-6 py-24">
      <section className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold text-silver-50">
            درباره FateSilver
          </h1>

          <p className="mx-auto max-w-3xl text-base leading-8 text-silver-400">
            FateSilver با هدف ارائه محصولات نقره با کیفیت، شفافیت در معاملات
            و ایجاد تجربه‌ای مطمئن برای علاقه‌مندان به سرمایه‌گذاری در نقره
            فعالیت می‌کند.
          </p>
        </div>


        {/* Cards */}
        <div className="grid gap-6 md:grid-cols-3">

          <div className="card-surface p-6">
            <h2 className="mb-3 text-xl font-semibold text-silver-50">
              اصالت و کیفیت
            </h2>

            <p className="leading-7 text-silver-400">
              تمامی محصولات FateSilver با تمرکز بر کیفیت، مشخصات دقیق و
              اطلاعات شفاف به مشتریان معرفی می‌شوند.
            </p>
          </div>


          <div className="card-surface p-6">
            <h2 className="mb-3 text-xl font-semibold text-silver-50">
              سرمایه‌گذاری هوشمند
            </h2>

            <p className="leading-7 text-silver-400">
              نقره یکی از فلزات ارزشمند جهان است که می‌تواند بخشی از یک
              سبد سرمایه‌گذاری متنوع باشد.
            </p>
          </div>


          <div className="card-surface p-6">
            <h2 className="mb-3 text-xl font-semibold text-silver-50">
              همراهی با مشتری
            </h2>

            <p className="leading-7 text-silver-400">
              هدف ما ایجاد ارتباط بلندمدت با مشتریان و ارائه مشاوره مناسب
              برای انتخاب محصول است.
            </p>
          </div>

        </div>


        {/* Mission */}
        <div className="mt-12 rounded-2xl border border-white/10 bg-ink-900/50 p-8">

          <h2 className="mb-4 text-2xl font-bold text-silver-50">
            مأموریت ما
          </h2>

          <p className="leading-8 text-silver-400">
            ما تلاش می‌کنیم خرید و شناخت نقره را ساده‌تر، شفاف‌تر و
            حرفه‌ای‌تر کنیم؛ از معرفی محصولات گرفته تا پاسخگویی و مشاوره
            قبل از خرید.
          </p>

        </div>

      </section>
    </main>
  );
}