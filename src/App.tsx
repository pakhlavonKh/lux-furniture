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
import Home from "./pages/Home";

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
  const inAdmin = useLocation().pathname.startsWith("/admin");
  return (
    <>
      {/* In the shop under the word "Quote": there the buttons are at the bottom. */}
      <Toaster
        richColors
        closeButton={inAdmin}
        position={inAdmin ? "bottom-right" : "top-right"}
        {...(!inAdmin && { offset: { top: 88, right: 40 }, mobileOffset: { top: 74, left: 10, right: 10 } })}
      />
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
    <div className="mk-page">
      <div className="mk-container mk-state">
        <h1 className="mk-h2">{notFound ? t("errors.notFound") : t("errors.generic")}</h1>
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

/** An old address of a page that has moved. */
function MovedTo({ pathname }: { pathname: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname, search, hash }} replace />;
}

const legal = (doc: "privacy" | "terms") => async () => {
  const { default: Legal } = await import("./pages/Legal");
  return { Component: () => <Legal doc={doc} /> };
};

const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/showcase", element: <MovedTo pathname="/" /> },
      { path: "/catalog", lazy: page(() => import("./pages/Catalog")) },
      { path: "/category/:slug", lazy: page(() => import("./pages/Catalog")) },
      { path: "/series", lazy: page(() => import("./pages/Collections")) },
      { path: "/series/:slug", lazy: page(() => import("./pages/CollectionDetail")) },
      { path: "/collections", lazy: page(() => import("./pages/Collections")) },
      { path: "/collections/:slug", lazy: page(() => import("./pages/CollectionDetail")) },
      { path: "/product/:slug", lazy: page(() => import("./pages/Product")) },
      { path: "/rooms", lazy: page(() => import("./pages/RoomsPage")) },
      { path: "/projects", element: <MovedTo pathname="/rooms" /> },
      { path: "/corporate", lazy: page(() => import("./pages/Corporate")) },
      { path: "/b2b", lazy: page(() => import("./pages/Corporate")) },
      { path: "/delivery", lazy: page(() => import("./pages/Delivery")) },
      { path: "/payment", lazy: page(() => import("./pages/Delivery")) },
      { path: "/warranty", lazy: page(() => import("./pages/Delivery")) },
      { path: "/about", lazy: page(() => import("./pages/About")) },
      { path: "/production", lazy: page(() => import("./pages/About")) },
      { path: "/contact", lazy: page(() => import("./pages/Contact")) },
      { path: "/privacy", lazy: legal("privacy") },
      { path: "/terms", lazy: legal("terms") },
      { path: "/cart", lazy: page(() => import("./pages/Cart")) },
      { path: "/login", lazy: page(() => import("./pages/Auth/AuthPage")) },
      { path: "/signup", lazy: page(() => import("./pages/Auth/AuthPage")) },
      { path: "/account", lazy: page(() => import("./pages/Account/AccountPage")) },
      { path: "/profile", element: <MovedTo pathname="/account" /> },
      { path: "/profile/orders/:id", lazy: page(() => import("./pages/Account/OrderDetailsPage")) },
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
          <RouterProvider router={router} />
        </TooltipProvider>
      </QueryClientProvider>
    </LanguageProvider>
  );
}
