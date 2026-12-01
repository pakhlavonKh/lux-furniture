// src/App.tsx
import type { ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  isRouteErrorResponse,
  useRouteError,
  type RouteObject,
} from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/useLanguageHook";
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
  // Page titles/meta are set per page by <SEO />; the default title lives in index.html.
  return (
    <>
      {/* Scrolls to top on navigation, restores the position on Back/Forward. */}
      <ScrollRestoration />
      <Outlet />
    </>
  );
}

function RouteError() {
  const error = useRouteError();
  const { t } = useLanguage();
  // After a new deploy, an old tab may request chunks that no longer exist.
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
          className="btn-luxury"
          onClick={() => (isChunkError ? window.location.reload() : window.location.assign("/"))}
        >
          {isChunkError ? t("common.retry") : t("errors.goHome")}
        </button>
      </div>
    </div>
  );
}

const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <Catalog /> },
      { path: "/showcase", lazy: page(() => import("./pages/Index")) },
      { path: "/collections", lazy: page(() => import("./pages/Collections")) },
      { path: "/collections/:slug", lazy: page(() => import("./pages/CollectionDetail")) },
      { path: "/product/:slug", lazy: page(() => import("./pages/Product")) },
      { path: "/about", lazy: page(() => import("./pages/About")) },
      { path: "/contact", lazy: page(() => import("./pages/Contact")) },
      { path: "/cart", lazy: page(() => import("./pages/Cart")) },
      { path: "/login", lazy: page(() => import("./pages/Login")) },
      { path: "/signup", lazy: page(() => import("./pages/Signup")) },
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
