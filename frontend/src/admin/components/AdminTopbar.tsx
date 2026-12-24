import {
  Bell,
  ChevronLeft,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { api } from "@/services/apiClient";

interface AdminTopbarProps {
  sidebarCollapsed?: boolean;
}

interface AdminNotification {
  id: string;
  title: string;
  body: string;
  image_url?: string | null;
  type: string;
  published_at?: string | null;
  expires_at?: string | null;
  created_at: string;
}

interface AdminNotificationsResponse {
  items: AdminNotification[];
}

const pageTitles: Record<string, string> = {
  "/admindashboard": "داشبورد",
  "/admindashboard/market/rates": "نرخ‌ها",
  "/admindashboard/market/board": "تابلوی نرخ",
  "/admindashboard/market/history": "تاریخچه نرخ",
  "/admindashboard/products": "محصولات",
  "/admindashboard/news": "اخبار و مقالات",
  "/admindashboard/pages": "صفحات سایت",
  "/admindashboard/categories": "دسته‌بندی‌ها",
  "/admindashboard/media": "رسانه‌ها",
  "/admindashboard/customers": "مشتریان",
  "/admindashboard/requests": "درخواست‌ها",
  "/admindashboard/reports": "گزارش‌ها",
  "/admindashboard/analytics": "آمار سایت",
  "/admindashboard/activity": "فعالیت‌ها",
  "/admindashboard/notifications": "اعلان‌ها",
  "/admindashboard/sms": "پیامک",
  "/admindashboard/email": "ایمیل",
  "/admindashboard/members": "کاربران پنل",
  "/admindashboard/security": "امنیت",
  "/admindashboard/firewall": "Firewall",
  "/admindashboard/settings": "تنظیمات",
};

const READ_STORAGE_KEY = "fatesilver.admin.read_notifications";

function loadReadIds(): string[] {
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function saveReadIds(ids: string[]) {
  try {
    window.localStorage.setItem(
      READ_STORAGE_KEY,
      JSON.stringify(ids.slice(-100))
    );
  } catch {
    // localStorage may be unavailable; notification display still works.
  }
}

function formatNotificationTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString("fa-IR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default function AdminTopbar(props: AdminTopbarProps) {
  void props.sidebarCollapsed;

  const location = useLocation();
  const notificationRef = useRef<HTMLDivElement | null>(null);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [readIds, setReadIds] = useState<string[]>(loadReadIds);

  const title = pageTitles[location.pathname] ?? "پنل مدیریت";

  const pathParts = useMemo(
    () =>
      location.pathname
        .split("/")
        .filter(Boolean)
        .slice(1),
    [location.pathname]
  );

  async function loadNotifications() {
    setLoadingNotifications(true);
    setNotificationError("");

    try {
      const result =
        await api.get<AdminNotificationsResponse>(
          "/admin/notifications"
        );

      setNotifications(
        Array.isArray(result.items) ? result.items : []
      );
    } catch (error) {
      setNotificationError(
        error instanceof Error
          ? error.message
          : "دریافت اعلان‌ها با خطا مواجه شد."
      );
    } finally {
      setLoadingNotifications(false);
    }
  }

  useEffect(() => {
    loadNotifications();

    const timer = window.setInterval(() => {
      loadNotifications();
    }, 60_000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target as Node
        )
      ) {
        setNotificationsOpen(false);
      }
    }

    if (notificationsOpen) {
      document.addEventListener(
        "mousedown",
        handleOutsideClick
      );
    }

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, [notificationsOpen]);

  const unreadNotifications = notifications.filter(
    (notification) => !readIds.includes(notification.id)
  );

  function markAsRead(id: string) {
    const next = readIds.includes(id)
      ? readIds
      : [...readIds, id];

    setReadIds(next);
    saveReadIds(next);
  }

  function markAllAsRead() {
    const next = Array.from(
      new Set([
        ...readIds,
        ...notifications.map((notification) => notification.id),
      ])
    );

    setReadIds(next);
    saveReadIds(next);
  }

  return (
    <header
      dir="rtl"
      className={[
        "sticky top-0 z-40 h-[76px]",
        "border-b border-white/10 bg-ink-950/90 backdrop-blur-xl",
        "transition-all duration-300",
      ].join(" ")}
    >
      <div className="flex h-full items-center justify-between gap-6 px-5 sm:px-7">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-[11px] text-silver-600">
            <span>FateSilver</span>

            {pathParts.length > 0 && (
              <>
                <ChevronLeft className="h-3 w-3" />
                <span>مدیریت</span>
              </>
            )}
          </div>

          <h1 className="truncate text-lg font-semibold text-silver-50">
            {title}
          </h1>
        </div>

        <div className="hidden max-w-md flex-1 lg:block">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-silver-600" />

            <input
              type="search"
              placeholder="جستجو در پنل..."
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] pr-11 pl-4 text-sm text-silver-100 outline-none transition placeholder:text-silver-600 focus:border-silver-400/30 focus:bg-white/[0.05]"
            />

            <kbd className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-silver-600 xl:block">
              Ctrl K
            </kbd>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            ref={notificationRef}
            className="relative"
          >
            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-silver-400 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-silver-100"
              aria-label="اعلان‌ها"
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen(
                  (current) => !current
                );
              }}
            >
              <Bell className="h-[18px] w-[18px]" />

              {unreadNotifications.length > 0 && (
                <>
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-silver-200" />

                  {unreadNotifications.length > 9 && (
                    <span className="absolute -right-2 -top-2 flex min-w-5 items-center justify-center rounded-full border border-ink-950 bg-silver-100 px-1 text-[9px] font-bold text-ink-950">
                      9+
                    </span>
                  )}
                </>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute left-0 top-12 z-50 w-[360px] max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-white/10 bg-ink-950/98 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                  <div>
                    <div className="text-sm font-semibold text-silver-50">
                      اعلان‌ها
                    </div>
                    <div className="mt-1 text-[11px] text-silver-600">
                      {unreadNotifications.length > 0
                        ? `${unreadNotifications.length} اعلان خوانده‌نشده`
                        : "همه اعلان‌ها خوانده شده‌اند"}
                    </div>
                  </div>

                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-[11px] text-silver-500 transition hover:text-silver-100"
                    >
                      علامت‌گذاری همه
                    </button>
                  )}
                </div>

                <div className="max-h-[430px] overflow-y-auto">
                  {loadingNotifications && (
                    <div className="px-5 py-8 text-center text-sm text-silver-500">
                      در حال دریافت اعلان‌ها...
                    </div>
                  )}

                  {!loadingNotifications &&
                    notificationError && (
                      <div className="px-5 py-8 text-center text-sm leading-6 text-red-300">
                        {notificationError}
                      </div>
                    )}

                  {!loadingNotifications &&
                    !notificationError &&
                    notifications.length === 0 && (
                      <div className="px-5 py-10 text-center">
                        <Bell className="mx-auto h-6 w-6 text-silver-700" />
                        <div className="mt-3 text-sm text-silver-400">
                          اعلان جدیدی وجود ندارد.
                        </div>
                      </div>
                    )}

                  {!loadingNotifications &&
                    !notificationError &&
                    notifications.map((notification) => {
                      const unread = !readIds.includes(
                        notification.id
                      );

                      return (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() =>
                            markAsRead(notification.id)
                          }
                          className={[
                            "flex w-full gap-3 border-b border-white/5 px-4 py-4 text-right transition last:border-b-0",
                            unread
                              ? "bg-white/[0.035] hover:bg-white/[0.06]"
                              : "hover:bg-white/[0.025]",
                          ].join(" ")}
                        >
                          <div className="mt-1 shrink-0">
                            <span
                              className={[
                                "block h-2.5 w-2.5 rounded-full",
                                unread
                                  ? "bg-silver-200"
                                  : "bg-silver-800",
                              ].join(" ")}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <div
                                className={[
                                  "text-sm",
                                  unread
                                    ? "font-semibold text-silver-100"
                                    : "font-medium text-silver-400",
                                ].join(" ")}
                              >
                                {notification.title}
                              </div>

                              <span className="shrink-0 text-[10px] text-silver-700">
                                {formatNotificationTime(
                                  notification.published_at ??
                                    notification.created_at
                                )}
                              </span>
                            </div>

                            <p className="mt-1 text-xs leading-6 text-silver-600">
                              {notification.body}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          <div className="mx-1 hidden h-7 w-px bg-white/10 sm:block" />

          <button
            type="button"
            className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-white/5"
          >
            <div className="hidden text-left sm:block">
              <div className="text-xs font-semibold text-silver-100">
                مدیر سیستم
              </div>

              <div className="mt-0.5 flex items-center gap-1 text-[10px] text-silver-600">
                <ShieldCheck className="h-3 w-3" />
                Administrator
              </div>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-silver-300/20 bg-gradient-to-br from-silver-200 to-silver-500 text-xs font-bold text-ink-950 shadow-silver">
              FS
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
