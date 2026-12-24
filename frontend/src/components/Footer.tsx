import { Link } from "react-router-dom";
import { MessageCircle, Send, Mail, MapPin, Phone } from "lucide-react";

const CONTACT = {
  phone: "+989199047554",
  email: "info@fatesilver.ir",
  support: "@fatesilversupport",
  telegram: "@FateSilverGroup",
  address:
    "تهران - بلوار فردوس غربی - خیابان ورزی جنوبی - نبش ۱۵ غربی - پلاک ۲۶ - ساختمان کوروش - طبقه ۴ - واحد ۱۴",
};

const FOOTER_LINKS = [
  { label: "خانه", to: "/" },
  { label: "محصولات", to: "/products" },
  { label: "بازار", to: "/market" },
  { label: "اخبار", to: "/news" },
  { label: "درباره ما", to: "/about" },
  { label: "تماس با ما", to: "/contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink-950">
      <div className="container-fs py-16">
        <div className="grid gap-12 lg:grid-cols-4">

          <div>
            <Link to="/" className="inline-flex items-center">
              <img
                src="/images/logo/logo.png"
                alt="FateSilver"
                className="h-14 w-14 rounded-2xl object-cover"
              />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-silver-400">
              فیت‌سیلور؛ مرجع تخصصی معرفی محصولات و اطلاعات بازار فلزات ارزشمند.
            </p>

            <Link
              to="/contact"
              className="mt-6 inline-flex rounded-xl border border-silver-300/20 bg-white/5 px-5 py-3 text-sm font-semibold text-silver-100 transition hover:bg-white/10"
            >
              درخواست مشاوره
            </Link>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-bold text-silver-100">
              دسترسی سریع
            </h3>

            <div className="flex flex-col gap-3">
              {FOOTER_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm text-silver-400 transition hover:text-silver-100"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-bold text-silver-100">
              اطلاعات تماس
            </h3>

            <div className="space-y-4 text-sm text-silver-400">

              <a
                href={`tel:${CONTACT.phone}`}
                className="flex items-start gap-3 transition hover:text-silver-100"
              >
                <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                <span dir="ltr">{CONTACT.phone}</span>
              </a>

              <a
                href={`mailto:${CONTACT.email}`}
                className="flex items-start gap-3 transition hover:text-silver-100"
              >
                <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                <span dir="ltr">{CONTACT.email}</span>
              </a>

              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0" />
                <span className="leading-7">{CONTACT.address}</span>
              </div>

            </div>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-bold text-silver-100">
              ارتباط در تلگرام
            </h3>

            <div className="space-y-4 text-sm text-silver-400">

              <a
                href="https://t.me/fatesilversupport"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 transition hover:text-silver-100"
              >
                <MessageCircle className="h-4 w-4" />
                <span dir="ltr">{CONTACT.support}</span>
              </a>

              <a
                href="https://t.me/FateSilverGroup"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 transition hover:text-silver-100"
              >
                <Send className="h-4 w-4" />
                <span dir="ltr">{CONTACT.telegram}</span>
              </a>

              <a
                referrerPolicy="origin"
                target="_blank"
                href="https://trustseal.enamad.ir/?id=7428505&Code=6fRLMVuDwGrdOw5JPKZtqbGcgm5teZSE"
              >
                <img
                  referrerPolicy="origin"
                  src="https://trustseal.enamad.ir/logo.aspx?id=7428505&Code=6fRLMVuDwGrdOw5JPKZtqbGcgm5teZSE"
                  alt=""
                  style={{ cursor: "pointer" }}
                  code="6fRLMVuDwGrdOw5JPKZtqbGcgm5teZSE"
                />
              </a>
              <p className="pt-3 text-xs leading-6 text-silver-500">
                این وب‌سایت در حال حاضر صرفاً جهت معرفی محصولات و ارائه اطلاعات
                بازار فعالیت می‌کند و خرید آنلاین در آن انجام نمی‌شود.
              </p>

              <a
                referrerPolicy="origin"
                target="_blank"
                href="https://trustseal.enamad.ir/?id=7428505&Code=6fRLMVuDwGrdOw5JPKZtqbGcgm5teZSE"
              >
                <img
                  referrerPolicy="origin"
                  src="https://trustseal.enamad.ir/logo.aspx?id=7428505&Code=6fRLMVuDwGrdOw5JPKZtqbGcgm5teZSE"
                  alt="نماد اعتماد الکترونیکی"
                  style={{ cursor: "pointer" }}
                  code="6fRLMVuDwGrdOw5JPKZtqbGcgm5teZSE"
                />
              </a>


            </div>
          </div>

        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-silver-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} FateSilver — تمامی حقوق محفوظ است.</span>
          <span>اطلاعات بازار به‌صورت دوره‌ای به‌روزرسانی می‌شود.</span>
        </div>
      </div>
    </footer>
  );
}
