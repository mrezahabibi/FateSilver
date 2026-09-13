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

        <div className="mx-auto max-w-3xl">
          <div className="card-surface p-6 sm:p-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
