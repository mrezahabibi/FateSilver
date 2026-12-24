import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { AuthProvider } from "@/hooks/useAuth";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

import NotFoundPage from "@/pages/NotFoundPage";

import { adminPagesApi } from "@/api/adminPages";

const HomePage = lazy(() => import("@/pages/HomePage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const PublicProductsPage = lazy(() => import("@/pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("@/pages/ProductDetailPage"));
const MarketPage = lazy(() => import("@/pages/MarketPage"));
const NewsPage = lazy(() => import("@/pages/NewsPage"));
const NewsDetailPage = lazy(() => import("@/pages/NewsDetailPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const AdminChangePasswordPage = lazy(
  () => import("@/pages/AdminChangePasswordPage")
);
const AdminSetup2FAPage = lazy(() => import("@/pages/AdminSetup2FAPage"));
const AdminMembersPage = lazy(
  () => import("@/admin/pages/members/AdminMembersPage")
);
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
const AccountPage = lazy(() => import("@/pages/AccountPage"));
const AdminLayout = lazy(() => import("@/admin/components/AdminLayout"));
const DashboardPage = lazy(() => import("@/admin/pages/DashboardPage"));
const SecurityPage = lazy(() => import("@/admin/pages/security/SecurityPage"));
const ProductsPage = lazy(() => import("@/admin/pages/products/ProductsPage"));
const ProductCreatePage = lazy(
  () => import("@/admin/pages/products/ProductCreatePage")
);
const ProductEditPage = lazy(
  () => import("@/admin/pages/products/ProductEditPage")
);
const AdminNewsPage = lazy(() => import("@/admin/pages/news/NewsPage"));
const NewsCreatePage = lazy(() => import("@/admin/pages/news/NewsCreatePage"));
const NewsEditPage = lazy(() => import("@/admin/pages/news/NewsEditPage"));
const PagesPage = lazy(() => import("@/admin/pages/pages/PagesPage"));
const PageCreatePage = lazy(() => import("@/admin/pages/pages/PageCreatePage"));
const PageEditPage = lazy(() => import("@/admin/pages/pages/PageEditPage"));

function RouteLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-300">
      در حال بارگذاری صفحه...
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(
        hash.replace("#", "")
      );

      if (element) {
        setTimeout(() => {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 100);
      }
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [pathname, hash]);

  return null;
}

function PublicPageViewTracker() {
  const location = useLocation();

  useEffect(() => {
    void adminPagesApi.recordView(location.pathname).catch(() => {
      // Analytics must never interrupt the public site.
    });
  }, [location.pathname]);

  return null;
}

function PublicLayout() {
  return (
    <>
      <PublicPageViewTracker />
      <Header />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/products" element={<PublicProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/market" element={<MarketPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/account" element={<AccountPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <Footer />
    </>
  );
}

function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
          <Route path="security" element={<SecurityPage />} />

        <Route path="members" element={<AdminMembersPage />} />

        <Route path="products" element={<ProductsPage />} />
        <Route path="products/new" element={<ProductCreatePage />} />
        <Route path="products/:id" element={<ProductEditPage />} />

        <Route path="pages" element={<PagesPage />} />
        <Route path="pages/new" element={<PageCreatePage />} />
        <Route path="pages/:id" element={<PageEditPage />} />

        <Route path="news" element={<AdminNewsPage />} />
        <Route path="news/new" element={<NewsCreatePage />} />
        <Route path="news/:id" element={<NewsEditPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />

      <Suspense fallback={<RouteLoading />}>
        <Routes>
          {/* Authentication */}
          <Route path="/admindashboard_login" element={<LoginPage />} />
          <Route
            path="/admindashboard/change-password"
            element={<AdminChangePasswordPage />}
          />
          <Route
            path="/admindashboard/setup-2fa"
            element={<AdminSetup2FAPage />}
          />

          {/* Admin */}
          <Route path="/admindashboard/*" element={<AdminRoutes />} />

          {/* Public */}
          <Route path="/*" element={<PublicLayout />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
