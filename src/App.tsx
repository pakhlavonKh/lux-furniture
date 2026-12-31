// src/App.tsx
import type { ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  isRouteErrorResponse,
  useLocation,
  useRouteError,
  type RouteObject,
} from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/useLanguageHook";
import { LanguageUrlSync } from "@/components/common/LanguageUrlSync";
import Catalog from "./pages/Catalog";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false },
  },
});

/** Route modules are loaded on demand; the current page stays visible while they load. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

function RootLayout() {
  return (
    <>
      <LanguageUrlSync />
      {/* The position belongs to a step in the history: "Back" returns to it, while a link to the
          same page (the logo) opens it from the top. A full page load always has the key "default",
          so there the address tells one page from another. */}
      <ScrollRestoration
        getKey={(location) =>
          location.key === "default" ? `load:${location.pathname}${location.search}` : location.key
        }
      />
      <Outlet />
    </>
  );
}

function RouteError() {
  const error = useRouteError();
  const { t } = useLanguage();
  const isChunkError =
    error instanceof Error && /dynamically imported module|Importing a module script failed|Loading chunk/i.test(error.message);
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}>
      <div style={{ textAlign: "center", maxWidth: "28rem" }}>
        <p style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>
          {notFound ? t("errors.notFound") : t("errors.generic")}
        </p>
        <button
          type="button"
          className="mk-btn mk-btn--primary"
          onClick={() => (isChunkError ? window.location.reload() : window.location.assign("/"))}
        >
          {isChunkError ? t("common.retry") : t("errors.goHome")}
        </button>
      </div>
    </div>
  );
}

function RedirectToHome() {
  const { search } = useLocation();
  return <Navigate to={{ pathname: "/", search }} replace />;
}

const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <Catalog /> },
      { path: "/catalog", element: <RedirectToHome /> },
      { path: "/category/:slug", element: <Catalog /> },
      { path: "/showcase", element: <RedirectToHome /> },
      { path: "/series", lazy: page(() => import("./pages/Collections")) },
      { path: "/series/:slug", lazy: page(() => import("./pages/CollectionDetail")) },
      { path: "/collections", lazy: page(() => import("./pages/Collections")) },
      { path: "/collections/:slug", lazy: page(() => import("./pages/CollectionDetail")) },
      { path: "/product/:slug", lazy: page(() => import("./pages/Product")) },
      { path: "/projects", lazy: page(() => import("./pages/Projects")) },
      { path: "/corporate", lazy: page(() => import("./pages/Corporate")) },
      { path: "/b2b", lazy: page(() => import("./pages/Corporate")) },
      { path: "/delivery", lazy: page(() => import("./pages/Delivery")) },
      { path: "/payment", lazy: page(() => import("./pages/Delivery")) },
      { path: "/warranty", lazy: page(() => import("./pages/Delivery")) },
      { path: "/about", lazy: page(() => import("./pages/About")) },
      { path: "/production", lazy: page(() => import("./pages/About")) },
      { path: "/contact", lazy: page(() => import("./pages/Contact")) },
      { path: "/privacy", lazy: async () => { const m = await import("./pages/Legal"); return { Component: () => <m.default doc="privacy" /> }; } },
      { path: "/terms", lazy: async () => { const m = await import("./pages/Legal"); return { Component: () => <m.default doc="terms" /> }; } },
      { path: "/cart", lazy: page(() => import("./pages/Cart")) },
      { path: "/login", lazy: page(() => import("./pages/Auth/AuthPage")) },
      { path: "/signup", lazy: page(() => import("./pages/Auth/AuthPage")) },
      { path: "/account", lazy: page(() => import("./pages/Account/AccountPage")) },
      { path: "/profile", lazy: page(() => import("./pages/Profile/ProfilePage")) },
      { path: "/profile/orders/:id", lazy: page(() => import("./pages/Profile/OrderDetailsPage")) },
      { path: "/checkout", lazy: page(() => import("./pages/Checkout/CheckoutPage")) },
      { path: "/admin", lazy: page(() => import("./pages/Admin")) },
      { path: "*", lazy: page(() => import("./pages/NotFound")) },
    ],
  },
];

const router = createBrowserRouter(routes);

export default function App() {
  return (
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster richColors closeButton />
          <RouterProvider router={router} />
        </TooltipProvider>
      </QueryClientProvider>
    </LanguageProvider>
  );
}
