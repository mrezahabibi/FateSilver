
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ContactForm } from "@/components/contact/ContactForm";

export default function ContactPage() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#contact-form") {
      const timer = window.setTimeout(() => {
        const element = document.getElementById("contact-form");

        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);

      return () => window.clearTimeout(timer);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [location.pathname, location.hash]);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-ink-950 px-4 pb-20 pt-28 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <section className="mb-12 text-center">
          <span className="mb-4 inline-block rounded-full border border-silver-300/20 bg-white/5 px-4 py-2 text-xs text-silver-400">
            FATESILVER CONTACT
          </span>

          <h1 className="mb-4 text-4xl font-black text-silver-50">
            تماس با ما
          </h1>

          <p className="mx-auto max-w-3xl text-sm leading-8 text-silver-400">
            برای دریافت اطلاعات محصولات نقره، مشاوره خرید، اطلاع از
            شرایط فروش و پاسخ به سوالات خود، با تیم FateSilver در
            ارتباط باشید. کارشناسان ما آماده پاسخگویی به شما هستند.
          </p>
        </section>

        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          {/* Contact information */}
          <section className="card-surface h-fit p-6 sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-silver-50">
              راه‌های ارتباطی
            </h2>

            <div className="space-y-4">
              {/* Phone */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-2 text-xs text-silver-500">
                  تلفن تماس
                </p>

                <a
                  href="tel:+9199047554"
                  dir="ltr"
                  className="font-semibold text-silver-100 transition hover:text-white"
                >
                  +9199047554
                </a>
              </div>

              {/* Email */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-2 text-xs text-silver-500">
                  ایمیل
                </p>

                <a
                  href="mailto:info@fatesilver.ir"
                  dir="ltr"
                  className="font-semibold text-silver-100 transition hover:text-white"
                >
                  info@fatesilver.ir
                </a>
              </div>

              {/* Telegram Support */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-2 text-xs text-silver-500">
                  پشتیبانی تلگرام
                </p>

                <a
                  href="https://t.me/fatesilversupport"
                  target="_blank"
                  rel="noreferrer"
                  dir="ltr"
                  className="font-semibold text-silver-100 transition hover:text-white"
                >
                  @fatesilversupport
                </a>
              </div>

              {/* Telegram Channel */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-2 text-xs text-silver-500">
                  کانال تلگرام
                </p>

                <a
                  href="https://t.me/FateSilverGroup"
                  target="_blank"
                  rel="noreferrer"
                  dir="ltr"
                  className="font-semibold text-silver-100 transition hover:text-white"
                >
                  @FateSilverGroup
                </a>
              </div>

              {/* Address */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-2 text-xs text-silver-500">
                  آدرس دفتر
                </p>

                <p className="text-sm leading-7 text-silver-100">
                  تهران - بلوار فردوس غرب - خیابان ورزی جنوبی -
                  نبش پانزدهم غربی - پلاک 26 - ساختمان کوروش -
                  طبقه 4 - واحد 14
                </p>
              </div>
            </div>
          </section>

          {/* Contact form */}
          <section
           id="consultation"
           className="card-surface p-6 sm:p-8"
>
            <h2 className="mb-3 text-xl font-bold text-silver-50">
              ارسال پیام
            </h2>

            <p className="mb-7 text-sm leading-7 text-silver-400">
              اطلاعات خود را وارد کنید تا کارشناسان FateSilver در
              اولین فرصت با شما تماس بگیرند.
            </p>

            <ContactForm />
          </section>
        </div>
      </div>
    </main>
  );
}

