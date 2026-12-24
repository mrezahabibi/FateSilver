import { Outlet } from "react-router-dom";
import { useState } from "react";

import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

export default function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-ink-950 text-silver-100"
    >
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((value) => !value)}
      />

      <div
        className={[
          "min-h-screen transition-all duration-300",
          sidebarCollapsed ? "mr-[82px]" : "mr-[270px]",
        ].join(" ")}
      >
        <AdminTopbar sidebarCollapsed={sidebarCollapsed} />

        <main className="min-h-[calc(100vh-76px)] bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.035),_transparent_35%)]">
          <div className="mx-auto w-full max-w-[1600px] px-5 py-7 sm:px-7 lg:px-9">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
