import { Modal } from "../ui/Modal";
import { ContactForm } from "./ContactForm";
import { Product } from "../../types/product";

interface ContactModalProps {
open: boolean;
onClose: () => void;
presetProduct?: Product | null;
}

export function ContactModal({
open,
onClose,
presetProduct,
}: ContactModalProps) {
return ( <Modal
   open={open}
   onClose={onClose}
   labelledBy="contact-modal-title"
 > <div className="p-6 sm:p-8"> <h3
       id="contact-modal-title"
       className="mb-2 text-xl font-bold text-silver-50"
     >
درخواست مشاوره و استعلام </h3>


    <p className="mb-6 text-sm leading-7 text-silver-500">
      فرم زیر را تکمیل کنید تا کارشناسان فیت‌سیلور در اسرع وقت با شما
      تماس بگیرند.
    </p>

    <ContactForm
      presetProduct={presetProduct}
    />

    <button
      type="button"
      onClick={onClose}
      className="mt-4 w-full text-sm text-silver-500 transition hover:text-silver-200"
    >
      بستن
    </button>
  </div>
</Modal>


);
}
