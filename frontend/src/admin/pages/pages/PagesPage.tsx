import {
  BarChart3,
  Download,
  Edit3,
  Eye,
  FileText,
  MessageSquareText,
  Package,
  Plus,
  RefreshCw,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminPageHeader from "@/admin/components/AdminPageHeader";
import {
  adminPagesApi,
  type PagesReport,
} from "@/api/adminPages";
import type { ContactRequestStatus } from "@/types";

function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("fa-IR");
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatDateTime(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function csvEscape(value: unknown) {
  const text = String(value ?? "");

  if (
    text.includes(",") ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r")
  ) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function exportContactsCsv(report: PagesReport) {
  const rows = [
    [
      "نام",
      "موبایل",
      "ایمیل",
      "موضوع",
      "محصول",
      "وضعیت",
      "تاریخ ثبت",
      "پیام",
    ],
    ...report.contacts.items.map((item) => [
      item.name,
      item.mobile,
      item.email ?? "",
      item.subject ?? "",
      item.product_name ?? "",
      getStatusLabel(item.status),
      item.created_at,
      item.message,
    ]),
  ];

  const csv =
    "\uFEFF" +
    rows
      .map((row) => row.map(csvEscape).join(","))
      .join("\r\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `fatesilver-contact-report-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function getStatusLabel(status: ContactRequestStatus) {
  switch (status) {
    case "new":
      return "جدید";
    case "contacted":
      return "پیگیری‌شده";
    case "closed":
      return "بسته‌شده";
    default:
      return status;
  }
}

function getStatusClass(status: ContactRequestStatus) {
  switch (status) {
    case "new":
      return "border-amber-400/20 bg-amber-400/5 text-amber-300";
    case "contacted":
      return "border-sky-400/20 bg-sky-400/5 text-sky-300";
    case "closed":
      return "border-emerald-400/20 bg-emerald-400/5 text-emerald-300";
    default:
      return "border-white/10 bg-white/[0.03] text-silver-300";
  }
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: number;
  icon: typeof BarChart3;
  description: string;
}) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-silver-400">{title}</div>

          <div className="mt-2 text-3xl font-bold text-silver-50">
            {formatNumber(value)}
          </div>

          <div className="mt-2 text-xs text-silver-500">
            {description}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-silver-300">
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function SectionViewRow({
  title,
  path,
  views,
}: {
  title: string;
  path: string;
  views: number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-3 last:border-b-0">
      <div>
        <div className="text-sm font-medium text-silver-100">
          {title}
        </div>

        <div className="mt-1 font-mono text-xs text-silver-500">
          {path}
        </div>
      </div>

      <div className="text-sm font-semibold text-silver-200">
        {formatNumber(views)}
      </div>
    </div>
  );
}

export default function PagesPage() {
  const navigate = useNavigate();

  const [report, setReport] = useState<PagesReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [updatingContactId, setUpdatingContactId] = useState<string | null>(
    null,
  );

  const [deletingContactId, setDeletingContactId] = useState<string | null>(
    null,
  );

  const [contactPage, setContactPage] = useState(1);
  const [newsPage, setNewsPage] = useState(1);
  const [productPage, setProductPage] = useState(1);

  const CONTACT_PAGE_SIZE = 5;
  const NEWS_PAGE_SIZE = 5;
  const PRODUCT_PAGE_SIZE = 5;

  const loadReport = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await adminPagesApi.report({
          from: from || undefined,
          to: to || undefined,
        });

        setReport(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "دریافت گزارش صفحات سایت با خطا مواجه شد.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [from, to],
  );

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const sortedNews = useMemo(
    () =>
      [...(report?.news ?? [])].sort(
        (a, b) => Number(b.views) - Number(a.views),
      ),
    [report?.news],
  );

  const sortedProducts = useMemo(
    () =>
      [...(report?.products ?? [])].sort(
        (a, b) => Number(b.views) - Number(a.views),
      ),
    [report?.products],
  );

  const contactTotalPages = Math.max(
    1,
    Math.ceil(
      (report?.contacts.items.length ?? 0) / CONTACT_PAGE_SIZE,
    ),
  );

  const newsTotalPages = Math.max(
    1,
    Math.ceil(sortedNews.length / NEWS_PAGE_SIZE),
  );

  const productTotalPages = Math.max(
    1,
    Math.ceil(sortedProducts.length / PRODUCT_PAGE_SIZE),
  );

  const paginatedContacts = useMemo(() => {
    const start = (contactPage - 1) * CONTACT_PAGE_SIZE;

    return (report?.contacts.items ?? []).slice(
      start,
      start + CONTACT_PAGE_SIZE,
    );
  }, [report?.contacts.items, contactPage]);

  const paginatedNews = useMemo(() => {
    const start = (newsPage - 1) * NEWS_PAGE_SIZE;

    return sortedNews.slice(start, start + NEWS_PAGE_SIZE);
  }, [sortedNews, newsPage]);

  const paginatedProducts = useMemo(() => {
    const start = (productPage - 1) * PRODUCT_PAGE_SIZE;

    return sortedProducts.slice(start, start + PRODUCT_PAGE_SIZE);
  }, [sortedProducts, productPage]);

  useEffect(() => {
    setContactPage((current) =>
      Math.min(current, contactTotalPages),
    );
  }, [contactTotalPages]);

  useEffect(() => {
    setNewsPage((current) =>
      Math.min(current, newsTotalPages),
    );
  }, [newsTotalPages]);

  useEffect(() => {
    setProductPage((current) =>
      Math.min(current, productTotalPages),
    );
  }, [productTotalPages]);

  async function handleContactStatusChange(
    id: string,
    status: ContactRequestStatus,
  ) {
    try {
      setUpdatingContactId(id);
      setError("");

      await adminPagesApi.updateContactStatus(id, status);

      await loadReport(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تغییر وضعیت درخواست با خطا مواجه شد.",
      );
    } finally {
      setUpdatingContactId(null);
    }
  }

  async function handleDeleteContact(id: string, name: string) {
    const confirmed = window.confirm(
      `آیا از حذف درخواست مشاوره «${name}» مطمئن هستید؟\n\nاین عملیات قابل بازگشت نیست.`,
    );

    if (!confirmed) return;

    try {
      setDeletingContactId(id);
      setError("");

      await adminPagesApi.deleteContactRequest(id);

      await loadReport(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حذف درخواست مشاوره با خطا مواجه شد.",
      );
    } finally {
      setDeletingContactId(null);
    }
  }

  if (loading && !report) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          eyebrow="CONTENT"
          title="صفحات سایت"
          description="گزارش واقعی بازدید صفحات، اخبار، محصولات و درخواست‌های مشاوره"
        />

        <div className="card-surface flex min-h-[300px] items-center justify-center">
          <div className="flex items-center gap-3 text-sm text-silver-400">
            <RefreshCw size={18} className="animate-spin" />
            در حال دریافت گزارش...
          </div>
        </div>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          eyebrow="CONTENT"
          title="صفحات سایت"
          description="گزارش واقعی بازدید صفحات، اخبار، محصولات و درخواست‌های مشاوره"
        />

        <div className="card-surface p-6">
          <div className="text-sm text-red-400">{error}</div>

          <button
            type="button"
            onClick={() => void loadReport(true)}
            className="btn-primary mt-4"
          >
            <RefreshCw size={17} />
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CONTENT"
        title="صفحات سایت"
        description="گزارش واقعی بازدید صفحات، اخبار، محصولات و درخواست‌های مشاوره"
        actions={
          <button
            type="button"
            onClick={() => void loadReport(true)}
            disabled={refreshing}
            className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            بروزرسانی
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <section>
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 size={19} className="text-silver-300" />

          <h2 className="text-lg font-semibold text-silver-100">
            گزارش کلی سایت
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="بازدید امروز"
            value={Number(report.overview.today)}
            icon={TrendingUp}
            description="از ابتدای امروز"
          />

          <StatCard
            title="بازدید ۷ روز"
            value={Number(report.overview.last_7_days)}
            icon={BarChart3}
            description="هفت روز اخیر"
          />

          <StatCard
            title="بازدید ۳۰ روز"
            value={Number(report.overview.last_30_days)}
            icon={BarChart3}
            description="سی روز اخیر"
          />

          <StatCard
            title="کل بازدید"
            value={Number(report.overview.all_time)}
            icon={Eye}
            description="تمام بازدیدهای ثبت‌شده"
          />
        </div>

      </section>

      <section className="card-surface p-5">
        <div className="mb-3 flex items-center gap-2">
          <Eye size={19} className="text-silver-300" />

          <h2 className="text-base font-semibold text-silver-100">
            بازدید بخش‌های سایت
          </h2>
        </div>

        <SectionViewRow
          title="صفحه اصلی"
          path="/"
          views={Number(report.sections.home)}
        />

        <SectionViewRow
          title="درباره ما"
          path="/about"
          views={Number(report.sections.about)}
        />

        <SectionViewRow
          title="تماس با ما"
          path="/contact"
          views={Number(report.sections.contact)}
        />

        <SectionViewRow
          title="محصولات"
          path="/products"
          views={Number(report.sections.products)}
        />

        <SectionViewRow
          title="اخبار"
          path="/news"
          views={Number(report.sections.news)}
        />

        <SectionViewRow
          title="قیمت لحظه‌ای"
          path="/market"
          views={Number(report.sections.market)}
        />
      </section>

      <section className="card-surface overflow-hidden">
        <div className="border-b border-white/10 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquareText
                  size={19}
                  className="text-silver-300"
                />

                <h2 className="text-base font-semibold text-silver-100">
                  درخواست‌های مشاوره
                </h2>
              </div>

              <p className="mt-1 text-xs text-silver-500">
                فهرست واقعی درخواست‌ها و وضعیت پردازش هر درخواست
              </p>
            </div>

            <button
              type="button"
              onClick={() => exportContactsCsv(report)}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100"
            >
              <span className="flex items-center gap-2">
                <Download size={15} />
                خروجی CSV
              </span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="text-xs text-silver-500">
                کل درخواست‌ها
              </div>

              <div className="mt-2 text-2xl font-bold text-silver-100">
                {formatNumber(Number(report.contacts.total))}
              </div>
            </div>

            <div className="rounded-xl border border-amber-400/10 bg-amber-400/[0.02] p-4">
              <div className="text-xs text-silver-500">جدید</div>

              <div className="mt-2 text-2xl font-bold text-amber-400">
                {formatNumber(Number(report.contacts.new))}
              </div>
            </div>

            <div className="rounded-xl border border-sky-400/10 bg-sky-400/[0.02] p-4">
              <div className="text-xs text-silver-500">
                پیگیری‌شده
              </div>

              <div className="mt-2 text-2xl font-bold text-sky-400">
                {formatNumber(Number(report.contacts.contacted))}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-400/10 bg-emerald-400/[0.02] p-4">
              <div className="text-xs text-silver-500">بسته‌شده</div>

              <div className="mt-2 text-2xl font-bold text-emerald-400">
                {formatNumber(Number(report.contacts.closed))}
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-white/5 pt-5">
            <div className="mb-3 text-xs text-silver-500">
              فیلتر تاریخ درخواست‌های مشاوره
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs text-silver-500">
                  از تاریخ
                </span>

                <input
                  type="date"
                  value={from}
                  onChange={(event) => {
                    setFrom(event.target.value);
                    setContactPage(1);
                  }}
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3 py-2.5 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-silver-500">
                  تا تاریخ
                </span>

                <input
                  type="date"
                  value={to}
                  onChange={(event) => {
                    setTo(event.target.value);
                    setContactPage(1);
                  }}
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3 py-2.5 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </label>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void loadReport(true)}
                className="btn-primary"
              >
                اعمال فیلتر
              </button>

              {(from || to) && (
                <button
                  type="button"
                  onClick={() => {
                    setFrom("");
                    setTo("");
                  }}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-silver-300 transition hover:border-white/20 hover:text-silver-100"
                >
                  حذف فیلتر
                </button>
              )}
            </div>

            {(report.filters.from || report.filters.to) && (
              <div className="mt-3 text-xs text-silver-500">
                بازه گزارش:{" "}
                {formatDate(report.filters.from)} تا{" "}
                {formatDate(report.filters.to)}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-right">
            <thead className="border-b border-white/10 bg-white/[0.02]">
              <tr className="text-xs text-silver-400">
                <th className="px-5 py-4 font-medium">نام</th>
                <th className="px-5 py-4 font-medium">موبایل</th>
                <th className="px-5 py-4 font-medium">موضوع</th>
                <th className="px-5 py-4 font-medium">محصول</th>
                <th className="px-5 py-4 font-medium">تاریخ</th>
                <th className="px-5 py-4 font-medium">وضعیت</th>
                <th className="px-5 py-4 font-medium">پردازش</th>
                <th className="px-5 py-4 font-medium">حذف</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {paginatedContacts.map((item) => (
                <tr
                  key={item.id}
                  className="text-sm transition hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-silver-100">
                      {item.name}
                    </div>

                    {item.email && (
                      <div className="mt-1 text-xs text-silver-500">
                        {item.email}
                      </div>
                    )}
                  </td>

                  <td className="px-5 py-4 font-mono text-sm text-silver-200">
                    {item.mobile}
                  </td>

                  <td className="max-w-[220px] px-5 py-4">
                    <div className="truncate text-silver-200">
                      {item.subject || "درخواست مشاوره"}
                    </div>

                    <div
                      className="mt-1 max-w-[220px] truncate text-xs text-silver-500"
                      title={item.message}
                    >
                      {item.message}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-silver-300">
                    {item.product_name || "—"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-xs text-silver-400">
                    {formatDateTime(item.created_at)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-lg border px-2.5 py-1 text-xs ${getStatusClass(
                        item.status,
                      )}`}
                    >
                      {getStatusLabel(item.status)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <select
                      value={item.status}
                      disabled={updatingContactId === item.id}
                      onChange={(event) =>
                        void handleContactStatusChange(
                          item.id,
                          event.target.value as ContactRequestStatus,
                        )
                      }
                      className="rounded-lg border border-white/10 bg-ink-950 px-3 py-2 text-xs text-silver-200 outline-none transition focus:border-silver-400/50 disabled:cursor-wait disabled:opacity-50"
                    >
                      <option value="new">جدید</option>
                      <option value="contacted">پیگیری‌شده</option>
                      <option value="closed">بسته‌شده</option>
                    </select>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      title="حذف درخواست"
                      disabled={deletingContactId === item.id}
                      onClick={() =>
                        void handleDeleteContact(item.id, item.name)
                      }
                      className="rounded-lg border border-red-400/10 p-2 text-red-300 transition hover:border-red-400/30 hover:bg-red-400/5 disabled:cursor-wait disabled:opacity-40"
                    >
                      <Trash2
                        size={16}
                        className={
                          deletingContactId === item.id
                            ? "animate-pulse"
                            : ""
                        }
                      />
                    </button>
                  </td>
                </tr>
              ))}

              {report.contacts.items.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-14 text-center text-sm text-silver-500"
                  >
                    در این بازه زمانی هیچ درخواست مشاوره‌ای ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-silver-500">
            صفحه {contactPage} از {contactTotalPages}
            {" · "}
            {report.contacts.items.length} درخواست
          </div>

          {contactTotalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={contactPage <= 1}
                onClick={() =>
                  setContactPage((current) => Math.max(current - 1, 1))
                }
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                قبلی
              </button>

              <button
                type="button"
                disabled={contactPage >= contactTotalPages}
                onClick={() =>
                  setContactPage((current) =>
                    Math.min(current + 1, contactTotalPages),
                  )
                }
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                بعدی
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileText size={19} className="text-silver-300" />

              <h2 className="text-base font-semibold text-silver-100">
                اخبار
              </h2>
            </div>

            <p className="mt-1 text-xs text-silver-500">
              تعداد بازدید واقعی هر مقاله منتشرشده
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admindashboard/news")}
            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100"
          >
            مدیریت اخبار
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-right">
            <thead className="border-b border-white/10 bg-white/[0.02]">
              <tr className="text-xs text-silver-400">
                <th className="px-5 py-4 font-medium">عنوان</th>
                <th className="px-5 py-4 font-medium">Slug</th>
                <th className="px-5 py-4 font-medium">بازدید</th>
                <th className="px-5 py-4 font-medium">عملیات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {paginatedNews.map((item) => (
                <tr
                  key={item.id}
                  className="text-sm transition hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-silver-100">
                      {item.title}
                    </div>
                  </td>

                  <td className="px-5 py-4 font-mono text-xs text-silver-500">
                    /news/{item.slug}
                  </td>

                  <td className="px-5 py-4 font-semibold text-silver-200">
                    {formatNumber(Number(item.views))}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="مشاهده"
                        onClick={() =>
                          navigate(`/news/${item.slug}`)
                        }
                        className="rounded-lg border border-white/10 p-2 text-silver-400 transition hover:border-white/20 hover:text-silver-100"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        title="ویرایش"
                        onClick={() =>
                          navigate(`/admindashboard/news/${item.id}`)
                        }
                        className="rounded-lg border border-white/10 p-2 text-silver-400 transition hover:border-white/20 hover:text-silver-100"
                      >
                        <Edit3 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {sortedNews.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-sm text-silver-500"
                  >
                    هنوز مقاله منتشرشده‌ای وجود ندارد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-silver-500">
            صفحه {newsPage} از {newsTotalPages}
            {" · "}
            {sortedNews.length} مقاله
          </div>

          {newsTotalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={newsPage <= 1}
                onClick={() =>
                  setNewsPage((current) => Math.max(current - 1, 1))
                }
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                قبلی
              </button>

              <button
                type="button"
                disabled={newsPage >= newsTotalPages}
                onClick={() =>
                  setNewsPage((current) =>
                    Math.min(current + 1, newsTotalPages),
                  )
                }
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                بعدی
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Package size={19} className="text-silver-300" />

              <h2 className="text-base font-semibold text-silver-100">
                محصولات
              </h2>
            </div>

            <p className="mt-1 text-xs text-silver-500">
              تعداد بازدید واقعی صفحه هر محصول فعال
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admindashboard/products")}
            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100"
          >
            مدیریت محصولات
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-right">
            <thead className="border-b border-white/10 bg-white/[0.02]">
              <tr className="text-xs text-silver-400">
                <th className="px-5 py-4 font-medium">محصول</th>
                <th className="px-5 py-4 font-medium">Slug</th>
                <th className="px-5 py-4 font-medium">بازدید</th>
                <th className="px-5 py-4 font-medium">عملیات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {paginatedProducts.map((item) => (
                <tr
                  key={item.id}
                  className="text-sm transition hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-silver-100">
                      {item.name}
                    </div>
                  </td>

                  <td className="px-5 py-4 font-mono text-xs text-silver-500">
                    /products/{item.slug}
                  </td>

                  <td className="px-5 py-4 font-semibold text-silver-200">
                    {formatNumber(Number(item.views))}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="مشاهده"
                        onClick={() =>
                          navigate(`/products/${item.slug}`)
                        }
                        className="rounded-lg border border-white/10 p-2 text-silver-400 transition hover:border-white/20 hover:text-silver-100"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        title="ویرایش"
                        onClick={() =>
                          navigate(`/admindashboard/products/${item.id}`)
                        }
                        className="rounded-lg border border-white/10 p-2 text-silver-400 transition hover:border-white/20 hover:text-silver-100"
                      >
                        <Edit3 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {sortedProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-sm text-silver-500"
                  >
                    هنوز محصول فعالی وجود ندارد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-silver-500">
            صفحه {productPage} از {productTotalPages}
            {" · "}
            {sortedProducts.length} محصول
          </div>

          {productTotalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={productPage <= 1}
                onClick={() =>
                  setProductPage((current) => Math.max(current - 1, 1))
                }
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                قبلی
              </button>

              <button
                type="button"
                disabled={productPage >= productTotalPages}
                onClick={() =>
                  setProductPage((current) =>
                    Math.min(current + 1, productTotalPages),
                  )
                }
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:border-white/20 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                بعدی
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="card-surface p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Plus size={19} className="text-silver-300" />

              <h2 className="text-base font-semibold text-silver-100">
                صفحات سفارشی
              </h2>
            </div>

            <p className="mt-1 text-xs leading-6 text-silver-500">
              ساخت و مدیریت صفحات مستقل مانند شرایط و قوانین یا حریم خصوصی.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admindashboard/pages/new")}
            className="btn-primary"
          >
            <Plus size={17} />
            صفحه جدید
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-amber-400/10 bg-amber-400/[0.03] px-4 py-3 text-xs leading-6 text-amber-200/70">
          مدیریت محتوای صفحات سفارشی در حال آماده‌سازی ساختار ذخیره‌سازی
          مستقل است؛ فعلاً داده ساختگی در این بخش نمایش داده نمی‌شود.
        </div>
      </section>
    </div>
  );
}
