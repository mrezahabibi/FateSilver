import { useState } from "react";
import { NewsArticle } from "../types/news";
import { NewsCard } from "../components/news/NewsCard";
import { NewsModal } from "../components/news/NewsModal";

const newsArticles: NewsArticle[] = [
  {
    id: "news-1",
    title: "چرا نقره در سال‌های اخیر مورد توجه سرمایه‌گذاران قرار گرفته است؟",
    category: "سرمایه‌گذاری",
    image: "/images/news/silver-investment.jpg",
    summary:
      "نقره علاوه بر کاربردهای صنعتی، به‌عنوان یکی از فلزات ارزشمند جایگاه ویژه‌ای در بازار سرمایه‌گذاری دارد.",
    content:
      "نقره یکی از فلزات ارزشمند و پرکاربرد در جهان است که علاوه بر استفاده در صنایع مختلف، به‌عنوان یک دارایی قابل توجه برای سرمایه‌گذاری نیز شناخته می‌شود.\n\nافزایش تقاضای صنعتی، استفاده در فناوری‌های نوین و توجه سرمایه‌گذاران به فلزات گران‌بها از جمله عواملی هستند که می‌توانند بر بازار نقره تأثیرگذار باشند.\n\nدر FateSilver تلاش می‌کنیم اطلاعات کاربردی و قابل اتکایی درباره بازار نقره و روش‌های مختلف سرمایه‌گذاری در این فلز ارزشمند ارائه کنیم.",
    publishedAt: "2026-08-25T10:00:00Z",
  },
  {
    id: "news-2",
    title: "کاربردهای صنعتی نقره؛ از الکترونیک تا انرژی خورشیدی",
    category: "دانستنی‌های نقره",
    image: "/images/news/industrial-silver.jpg",
    summary:
      "نقره فقط یک فلز گران‌بها نیست؛ بخش قابل توجهی از تقاضای جهانی آن مربوط به صنایع مختلف است.",
    content:
      "نقره به دلیل رسانایی الکتریکی و حرارتی بسیار بالا در صنایع مختلف مورد استفاده قرار می‌گیرد.\n\nاز تجهیزات الکترونیکی و اتصالات گرفته تا پنل‌های خورشیدی، نقره یکی از مواد مهم در بسیاری از فناوری‌های مدرن است.\n\nهمین کاربردهای صنعتی باعث شده است بازار نقره علاوه بر عوامل اقتصادی، تحت تأثیر رشد فناوری و تولید صنعتی نیز قرار داشته باشد.",
    publishedAt: "2026-08-22T10:00:00Z",
  },
  {
    id: "news-3",
    title: "شمش نقره چیست و هنگام خرید به چه نکاتی توجه کنیم؟",
    category: "راهنمای خرید",
    image: "/images/news/News03.jpg",
    summary:
      "عیار، وزن، اصالت و شرایط نگهداری از مهم‌ترین نکاتی هستند که هنگام خرید شمش نقره باید بررسی شوند.",
    content:
      "شمش نقره یکی از روش‌های رایج برای نگهداری و سرمایه‌گذاری روی نقره است.\n\nهنگام خرید شمش بهتر است به وزن، عیار، اصالت و مشخصات درج‌شده روی محصول توجه شود. همچنین نگهداری صحیح شمش برای جلوگیری از آسیب‌های فیزیکی اهمیت زیادی دارد.\n\nدر FateSilver اطلاعات محصولات و مشخصات هر شمش به‌صورت شفاف در اختیار مشتری قرار خواهد گرفت.",
    publishedAt: "2026-08-19T10:00:00Z",
  },
  {
    id: "news-4",
    title: "تفاوت شمش نقره و ساچمه نقره چیست؟",
    category: "راهنمای خرید",
    image: "/images/news/NEW04.jpg",
    summary:
      "شمش و ساچمه نقره هر دو از محصولات پرکاربرد بازار هستند اما کاربرد و شیوه استفاده متفاوتی دارند.",
    content:
      "شمش نقره معمولاً در وزن‌های مشخص تولید می‌شود و گزینه‌ای مناسب برای نگهداری و سرمایه‌گذاری است.\n\nساچمه نقره بیشتر در صنایع، تولید و فرآیندهای ساخت مورد استفاده قرار می‌گیرد و می‌تواند بر اساس نیاز مشتری در وزن‌های مختلف تهیه شود.\n\nانتخاب میان این دو محصول به هدف خرید، میزان سرمایه و کاربرد مورد نظر بستگی دارد.",
    publishedAt: "2026-08-16T10:00:00Z",
  },
  {
    id: "news-5",
    title: "عوامل مؤثر بر قیمت جهانی نقره",
    category: "بازار نقره",
    image: "/images/news/silver-market.jpg",
    summary:
      "قیمت نقره تحت تأثیر مجموعه‌ای از عوامل اقتصادی، صنعتی و شرایط بازارهای جهانی قرار دارد.",
    content:
      "قیمت جهانی نقره می‌تواند تحت تأثیر عوامل مختلفی مانند میزان عرضه و تقاضا، وضعیت اقتصاد جهانی، تقاضای صنعتی، نرخ بهره و شرایط بازار فلزات گران‌بها تغییر کند.\n\nبه همین دلیل بررسی قیمت نقره باید در کنار شرایط کلی بازار و عوامل اقتصادی انجام شود.",
    publishedAt: "2026-08-12T10:00:00Z",
  },
  {
    id: "news-6",
    title: "نقره؛ فلزی ارزشمند با آینده‌ای صنعتی",
    category: "تحلیل بازار",
    image: "/images/news/News06.jpg",
    summary:
      "رشد فناوری‌های نوین می‌تواند نقش نقره را در صنایع آینده پررنگ‌تر کند.",
    content:
      "افزایش استفاده از فناوری‌های نوین، انرژی‌های تجدیدپذیر و تجهیزات الکترونیکی باعث شده است توجه بسیاری به آینده تقاضای صنعتی نقره جلب شود.\n\nترکیب ویژگی‌های منحصربه‌فرد نقره با کاربردهای صنعتی گسترده، این فلز را به یکی از مواد مهم در بسیاری از فناوری‌های امروزی تبدیل کرده است.",
    publishedAt: "2026-08-08T10:00:00Z",
  },
];

const categories = [
  "همه",
  "سرمایه‌گذاری",
  "بازار نقره",
  "راهنمای خرید",
  "دانستنی‌های نقره",
  "تحلیل بازار",
];

export default function NewsPage() {
  const [selectedArticle, setSelectedArticle] =
    useState<NewsArticle | null>(null);

  const [selectedCategory, setSelectedCategory] = useState("همه");

  const filteredArticles =
    selectedCategory === "همه"
      ? newsArticles
      : newsArticles.filter(
          (article) => article.category === selectedCategory
        );

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-ink-950 px-4 pb-20 pt-28 sm:px-6"
    >
      <div className="mx-auto max-w-7xl">
        <section className="mb-12 text-center">
          <span className="mb-4 inline-block rounded-full border border-silver-300/20 bg-white/5 px-4 py-2 text-xs tracking-wider text-silver-400">
            FATESILVER NEWS
          </span>

          <h1 className="mb-4 text-3xl font-black text-silver-50 sm:text-4xl lg:text-5xl">
            اخبار و مقالات
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-8 text-silver-500 sm:text-base">
            آخرین مطالب، تحلیل‌ها و دانستنی‌های کاربردی درباره نقره،
            سرمایه‌گذاری و بازار فلزات گران‌بها
          </p>
        </section>

        <div className="mb-10 flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-xl border px-4 py-2.5 text-xs transition-all duration-300 sm:px-5 sm:text-sm ${
                selectedCategory === category
                  ? "border-silver-200/50 bg-silver-100 text-ink-950 shadow-lg"
                  : "border-white/10 bg-white/5 text-silver-400 hover:border-silver-300/30 hover:bg-white/10 hover:text-silver-100"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                onSelect={setSelectedArticle}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-16 text-center">
            <p className="text-silver-500">
              مطلبی در این دسته‌بندی وجود ندارد.
            </p>
          </div>
        )}
      </div>

      {selectedArticle && (
        <NewsModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
        />
      )}
    </main>
  );
}