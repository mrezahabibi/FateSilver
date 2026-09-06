import { SectionHeading } from "../ui/SectionHeading";
import { ContactForm } from "../contact/ContactForm";

export function ContactSection() {
  return (
    <section id="contact" className="relative bg-ink-900/40 py-24 sm:py-32">
      <div className="container-fs">
        <SectionHeading
          eyebrow="در تماس باشید"
          title="سوالی دارید؟ با ما در ارتباط باشید"
          description="برای دریافت مشاوره، استعلام محصولات یا هر پرسش دیگری، فرم زیر را تکمیل کنید."
        />

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-5">
          <div className="card-surface p-6 sm:p-8 lg:col-span-3">
            <ContactForm />
          </div>

          <div className="flex flex-col justify-center gap-6 lg:col-span-2">
            <div className="card-surface p-6">
              <h4 className="mb-1 text-sm font-semibold text-silver-100">
                آدرس
              </h4>
              <p className="text-sm text-silver-500">تهران، ایران</p>
            </div>
            <div className="card-surface p-6">
              <h4 className="mb-1 text-sm font-semibold text-silver-100">
                تلفن تماس
              </h4>
              <p dir="ltr" className="text-right text-sm text-silver-500">
                021-00000000
              </p>
            </div>
            <div className="card-surface p-6">
              <h4 className="mb-1 text-sm font-semibold text-silver-100">
                ایمیل
              </h4>
              <p dir="ltr" className="text-right text-sm text-silver-500">
                info@fatesilver.example
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
