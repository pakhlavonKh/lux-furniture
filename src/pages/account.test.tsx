// src/pages/account.test.tsx — the customer's orders: every page of the account shares one cache.
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { vi } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import AccountPage from "./Account/AccountPage";
import OrderDetailsPage from "./Profile/OrderDetailsPage";
import ProfilePage from "./Profile/ProfilePage";

const order = {
  _id: "o1",
  orderNumber: "ORD-1",
  orderStatus: "in_production",
  grandTotal: 3825000,
  createdAt: "2026-12-31T10:00:00.000Z",
  deliveryAddress: { fullName: "Ali", phone: "+998901234567", city: "", address: "" },
  items: [
    {
      nameSnapshot: "Стол офисный",
      quantity: 1,
      priceSnapshot: 3825000,
      totalItemPrice: 3825000,
      variantSnapshot: { sku: "S1", size: "1600*900*750" },
      configuration: { color: "Венге Магия (H1137)", selection: { colorMode: "single", primary: "wenge-magic" } },
    },
  ],
};

const answers: Record<string, unknown> = {
  "/api/users/me": { success: true, user: { _id: "u1", name: "Ali", phone: "+998901234567" } },
  "/api/orders/my": { success: true, orders: [order] },
  "/api/orders/o1": { success: true, data: order },
  "/api/products?active=true": { success: true, data: [] },
};

function open(path: string) {
  const router = createMemoryRouter(
    [
      { path: "/account", element: <AccountPage /> },
      { path: "/profile", element: <ProfilePage /> },
      { path: "/profile/orders/:id", element: <OrderDetailsPage /> },
      { path: "*", element: <p>other page</p> },
    ],
    { initialEntries: [path] }
  );
  render(
    <LanguageProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </LanguageProvider>
  );
  return router;
}

describe("customer account", () => {
  beforeEach(() => {
    localStorage.setItem("language", "ru");
    localStorage.setItem("languageSource", "manual");
    localStorage.setItem("authToken", "token");
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const body = answers[String(input)] ?? { success: true, data: [] };
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    });
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => vi.restoreAllMocks());

  it("opens «Мои заказы» after the account and the order page (it used to be a blank screen)", async () => {
    const router = open("/account");
    fireEvent.mouseDown(await screen.findByRole("tab", { name: "Заказы" }), { button: 0 });

    const card = await screen.findByRole("link", { name: /ORD-1/ });
    expect(card).toHaveTextContent("В производстве");
    expect(card).toHaveTextContent("дек");

    fireEvent.click(card);
    expect(await screen.findByText(/Венге Магия \(H1137\)/)).toBeInTheDocument();
    expect(document.querySelector(".order-timeline .is-current")).toHaveTextContent("В производстве");

    fireEvent.click(document.querySelector(".pbreadcrumb a")!);
    await waitFor(() => expect(router.state.location.pathname).toBe("/profile"));
    expect(await screen.findByRole("heading", { name: "Мои заказы" })).toBeInTheDocument();
    expect(document.querySelectorAll(".profile-order-row")).toHaveLength(1);
  });

  it("leaves nothing of the customer after signing out", async () => {
    const router = open("/account");
    fireEvent.click(await screen.findByRole("button", { name: "Выход" }));
    await waitFor(() => expect(router.state.location.pathname).not.toBe("/account"));
    expect(localStorage.getItem("authToken")).toBeNull();
    expect(screen.queryByDisplayValue("Ali")).toBeNull();
  });
});
