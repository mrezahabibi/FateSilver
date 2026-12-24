import { ArrowRight, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import AdminPageHeader from "@/admin/components/AdminPageHeader";

export default function ProductEditPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  return (
    <div dir="rtl">
      <AdminPageHeader
        eyebrow="CONTENT / PRODUCTS"
        title="ویرایش محصول"
        description={`در حال ویرایش محصول: ${id ?? "—"}`}
        actions={
          <button
            type="button"
            onClick={() => navigate("/admindashboard/products")}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-silver-300 transition hover:bg-white/5"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت
          </button>
        }
      />

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-silver-100">
              فرم ویرایش
            </h3>
            <p className="mt-2 text-sm text-silver-600">
              فرم کامل ویرایش محصول در مرحله اتصال به API تکمیل می‌شود.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-silver-100 px-4 py-2.5 text-sm font-semibold text-ink-950"
          >
            <Save className="h-4 w-4" />
            ذخیره تغییرات
          </button>
        </div>
      </div>
    </div>
  );
}
