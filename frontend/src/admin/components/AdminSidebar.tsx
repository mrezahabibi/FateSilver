import {
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Package,
  ShieldCheck,
  Users,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface MenuItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
}

const mainItems: MenuItem[] = [
  {
    label: "داشبورد",
    path: "/admindashboard",
    icon: LayoutDashboard,
  },
  {
    label: "اعضای سایت",
    path: "/admindashboard/members",
    icon: Users,
  },
];

const contentItems: MenuItem[] = [
  {
    label: "محصولات",
    path: "/admindashboard/products",
    icon: Package,
  },
  {
    label: "اخبار و مقالات",
    path: "/admindashboard/news",
    icon: Newspaper,
  },
  {
    label: "صفحات سایت",
    path: "/admindashboard/pages",
    icon: FileText,
  },
];

const systemItems: MenuItem[] = [
  {
    label: "امنیت",
    path: "/admindashboard/security",
    icon: ShieldCheck,
  },
];

function SidebarLink({
  item,
  collapsed,
}: {
  item: MenuItem;
  collapsed: boolean;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.path === "/admindashboard"}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        [
          "group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all",
          collapsed ? "justify-center" : "",
          isActive
            ? "bg-white/10 text-silver-50 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
            : "text-silver-500 hover:bg-white/5 hover:text-silver-100",
        ].join(" ")
      }
    >
      <Icon size={19} strokeWidth={1.8} className="shrink-0" />

      {!collapsed && (
        <span className="truncate">
          {item.label}
        </span>
      )}
    </NavLink>
  );
}

export default function AdminSidebar({
  collapsed,
  onToggle,
}: AdminSidebarProps) {
  return (
    <aside
      dir="rtl"
      className={[
        "fixed right-0 top-0 z-40 flex h-screen flex-col border-l border-white/10",
        "bg-ink-950/95 backdrop-blur-xl",
        "transition-all duration-300",
        collapsed ? "w-[82px]" : "w-[270px]",
      ].join(" ")}
    >
      <div
        className={[
          "flex h-[76px] shrink-0 items-center border-b border-white/10",
          collapsed ? "justify-center px-3" : "justify-between px-5",
        ].join(" ")}
      >
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-lg font-black tracking-wide text-silver-50">
              FATESILVER
            </div>
            <div className="mt-0.5 text-[10px] uppercase tracking-[0.25em] text-silver-600">
              Admin Panel
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "باز کردن منو" : "بستن منو"}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-silver-500 transition hover:border-white/20 hover:bg-white/5 hover:text-silver-100"
        >
          {collapsed ? (
            <ChevronLeft size={18} />
          ) : (
            <ChevronRight size={18} />
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-1">
          {!collapsed && (
            <div className="mb-2 px-3 text-[10px] font-semibold tracking-[0.18em] text-silver-700">
              OVERVIEW
            </div>
          )}

          {mainItems.map((item) => (
            <SidebarLink
              key={item.path}
              item={item}
              collapsed={collapsed}
            />
          ))}
        </div>

        <div className="my-5 border-t border-white/5" />

        <div className="space-y-1">
          {!collapsed && (
            <div className="mb-2 px-3 text-[10px] font-semibold tracking-[0.18em] text-silver-700">
              CONTENT
            </div>
          )}

          {contentItems.map((item) => (
            <SidebarLink
              key={item.path}
              item={item}
              collapsed={collapsed}
            />
          ))}
        </div>

        <div className="my-5 border-t border-white/5" />

        <div className="space-y-1">
          {!collapsed && (
            <div className="mb-2 px-3 text-[10px] font-semibold tracking-[0.18em] text-silver-700">
              SYSTEM
            </div>
          )}

          {systemItems.map((item) => (
            <SidebarLink
              key={item.path}
              item={item}
              collapsed={collapsed}
            />
          ))}
        </div>
      </div>

      <div className="shrink-0 border-t border-white/10 p-3">
        <button
          type="button"
          title={collapsed ? "خروج" : undefined}
          className={[
            "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-silver-500 transition",
            "hover:bg-red-400/5 hover:text-red-300",
            collapsed ? "justify-center" : "",
          ].join(" ")}
          onClick={() => {
            window.location.href = "/admindashboard_login";
          }}
        >
          <LogOut size={19} strokeWidth={1.8} />

          {!collapsed && <span>خروج از پنل</span>}
        </button>
      </div>
    </aside>
  );
}
