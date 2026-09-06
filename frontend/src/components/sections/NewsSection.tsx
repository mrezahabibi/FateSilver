import { useState } from "react";
import { useNews } from "../../hooks/useNews";
import { SectionHeading } from "../ui/SectionHeading";
import { Spinner } from "../ui/Spinner";
import { ErrorState } from "../ui/ErrorState";
import { NewsModal } from "../news/NewsModal";
import { NewsArticle } from "../../types/news";

const FEATURED_ARTICLES: NewsArticle[] = [
  {
    id: "silver-mines-world",
    title: "بزرگ‌ترین معادن نقره جهان؛ از مکزیک تا ایران",
    summary:
      "بررسی مهم‌ترین معادن نقره جهان، کشورهای پیشرو در استخراج این فلز ارزشمند و جایگاه ایران در صنعت نقره.",
    content: `
نقره یکی از فلزات گران‌بهایی است که علاوه بر ارزش سرمایه‌ای، کاربردهای گسترده‌ای در صنایع مختلف دارد.
بخش بزرگی از تولید جهانی نقره از معادن بزرگ در کشورهای مکزیک، پرو، چین و استرالیا انجام می‌شود.
مکزیک در سال‌های اخیر یکی از بزرگ‌ترین تولیدکنندگان نقره جهان بوده و معادن تاریخی متعددی در این کشور فعالیت دارند.
معدن Cannington در استرالیا نیز یکی از شناخته‌شده‌ترین معادن نقره جهان محسوب می‌شود.
در ایران نیز استخراج نقره بیشتر به صورت جانبی از معادن سرب، روی و مس انجام می‌شود.
استان‌هایی مانند زنجان، یزد، کرمان و آذربایجان شرقی در حوزه معادن فلزی اهمیت زیادی دارند.
شناخت منابع استخراج نقره به سرمایه‌گذاران کمک می‌کند عوامل تأثیرگذار بر عرضه جهانی این فلز را بهتر درک کنند.
`,
    category: "معدن و استخراج نقره",
    publishedAt: "2026-09-04",
    image: "/images/news/HomeNews1.jpg",
  },

  {
    id: "viking-silver-hoard",
    title: "کشف بزرگ‌ترین گنجینه نقره وایکینگ‌ها در دانمارک",
    summary:
      "کشف مجموعه‌ای تاریخی از سکه‌ها و اشیای نقره‌ای که اطلاعات تازه‌ای درباره تجارت دوران وایکینگ‌ها ارائه می‌دهد.",
    content: `
یک کشف تاریخی در دانمارک توجه باستان‌شناسان جهان را به خود جلب کرده است.
این مجموعه شامل تعداد زیادی سکه و اشیای ساخته‌شده از نقره متعلق به دوران وایکینگ‌ها است.
کارشناسان معتقدند این گنجینه نشان‌دهنده اهمیت نقره در تجارت و اقتصاد جوامع گذشته بوده است.
نقره در دوران باستان علاوه بر استفاده تزئینی، یکی از مهم‌ترین ابزارهای مبادله محسوب می‌شد.
این کشف ارزش تاریخی بالایی دارد و اطلاعات جدیدی درباره مسیرهای تجاری اروپا در قرون گذشته ارائه می‌کند.
مطالعه چنین آثاری نشان می‌دهد نقره همواره جایگاهی فراتر از یک فلز معمولی داشته است.
امروزه نیز نقره همچنان در اقتصاد جهانی، صنعت و سرمایه‌گذاری نقش مهمی دارد.
`,
    category: "اخبار جهانی نقره",
    publishedAt: "2026-09-04",
    image: "/images/news/HomeNews2.jpg",
  },

  {
    id: "silver-price-analysis",
    title: "کاهش قیمت جهانی نقره؛ آیا نقره هنوز گزینه مناسبی برای سرمایه‌گذاری است؟",
    summary:
      "تحلیل عوامل مؤثر بر قیمت نقره، کاربردهای صنعتی و آینده این فلز ارزشمند در بازار جهانی.",
    content: `
قیمت جهانی نقره مانند سایر دارایی‌های ارزشمند تحت تأثیر عوامل اقتصادی مختلف تغییر می‌کند.
نرخ بهره، ارزش دلار، تقاضای صنعتی و شرایط اقتصادی جهان از مهم‌ترین عوامل تأثیرگذار بر قیمت نقره هستند.
برخلاف طلا، بخش قابل توجهی از تقاضای نقره مربوط به صنایع مختلف است.
صنایع الکترونیک، انرژی خورشیدی و فناوری‌های نوین از مصرف‌کنندگان مهم نقره هستند.
به همین دلیل برخی تحلیلگران معتقدند رشد فناوری می‌تواند در بلندمدت از تقاضای نقره حمایت کند.
سرمایه‌گذاری در نقره نیازمند شناخت بازار، بررسی روند قیمت و توجه به افق زمانی سرمایه‌گذار است.
نقره می‌تواند برای برخی سرمایه‌گذاران به عنوان بخشی از تنوع سبد دارایی مورد توجه قرار گیرد.
`,
    category: "تحلیل بازار نقره",
    publishedAt: "2026-09-04",
    image: "/images/news/HomeNews3.jpg",
  },
];


export function NewsSection() {
  const { items, loading, error } = useNews(undefined, 6);

  const [selected, setSelected] =
    useState<NewsArticle | null>(null);

  const articles =
    items.length > 0 ? items : FEATURED_ARTICLES;


  return (
    <section
      id="news"
      className="relative bg-ink-950 py-20 sm:py-24"
    >
      <div className="container-fs">

        <SectionHeading
          eyebrow="اخبار و مقالات"
          title="تازه‌ترین اخبار دنیای نقره"
          description="تحلیل‌ها، رویدادها و مقالات تخصصی مرتبط با بازار نقره را دنبال کنید."
        />


        {loading && (
          <Spinner label="در حال دریافت اخبار..." />
        )}


        {!loading && error && (
          <ErrorState message={error} />
        )}


        {!loading && (
          <div className="
          grid
          grid-cols-1
          gap-6
          md:grid-cols-3
          ">

            {articles.map((article) => (

              <article
                key={article.id}
                onClick={() => setSelected(article)}
                className="
                group
                cursor-pointer
                overflow-hidden
                rounded-3xl
                border
                border-silver-300/10
                bg-white/[0.03]
                transition-all
                duration-500
                hover:-translate-y-2
                hover:border-silver-200/30
                "
              >

                {article.image && (
                  <div className="
                  h-48
                  overflow-hidden
                  "
                  >
                    <img
                      src={article.image}
                      alt={article.title}
                      className="
                      h-full
                      w-full
                      object-cover
                      transition-transform
                      duration-700
                      group-hover:scale-110
                      "
                    />
                  </div>
                )}


                <div className="p-7">

                  <span className="
                  text-xs
                  text-silver-400
                  "
                  >
                    {article.category}
                  </span>


                  <h3 className="
                  mt-4
                  text-xl
                  font-bold
                  leading-9
                  text-silver-100
                  group-hover:text-white
                  "
                  >
                    {article.title}
                  </h3>


                  <p className="
                  mt-4
                  text-sm
                  leading-8
                  text-silver-500
                  "
                  >
                    {article.summary}
                  </p>


                  <div className="
                  mt-8
                  border-t
                  border-silver-300/10
                  pt-5
                  text-xs
                  text-silver-400
                  "
                  >
                    ادامه مطلب ←
                  </div>

                </div>

              </article>

            ))}

          </div>
        )}

      </div>


      <NewsModal
        article={selected}
        onClose={() => setSelected(null)}
      />

    </section>
  );
}