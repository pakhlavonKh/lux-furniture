// src/pages/account.test.tsx — the customer's orders: every page of the account shares one cache.
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { vi } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import AccountPage from "./Account/AccountPage";
import OrderDetailsPage from "./Account/OrderDetailsPage";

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
    const row = (await screen.findByText(/ORD-1/)).closest("li")!;
    expect(row).toHaveTextContent("В производстве");
    expect(row).toHaveTextContent("дек");

    fireEvent.click(screen.getByRole("link", { name: "Стол офисный" }));
    expect(await screen.findByText(/Венге Магия \(H1137\)/)).toBeInTheDocument();
    expect(document.querySelector(".order-timeline .is-current")).toHaveTextContent("В производстве");

    fireEvent.click(screen.getByRole("link", { name: "Мои заказы" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/account"));
    expect(await screen.findByRole("heading", { name: "Мои заказы" })).toBeInTheDocument();
    expect(document.querySelectorAll(".order-row")).toHaveLength(1);
  });

  it("puts a past order into the calculation again, in the same colour", async () => {
    answers["/api/orders/my"] = {
      success: true,
      orders: [{ ...order, items: [{ ...order.items[0], product: { _id: "p1", slug: "stol", name: { ru: "Стол" } } }] }],
    };
    const router = open("/account");
    fireEvent.click(await screen.findByRole("button", { name: "Повторить заказ" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/cart"));
    expect(JSON.parse(localStorage.getItem("cart")!)[0]).toMatchObject({
      slug: "stol",
      selection: { colorMode: "single", primary: "wenge-magic" },
    });
    answers["/api/orders/my"] = { success: true, orders: [order] };
  });

  it("leaves nothing of the customer after signing out", async () => {
    localStorage.setItem("checkoutContact", JSON.stringify({ name: "Ali", phone: "+998901234567", address: "" }));
    const router = open("/account");
    fireEvent.click(await screen.findByRole("button", { name: "Выход" }));
    await waitFor(() => expect(router.state.location.pathname).not.toBe("/account"));
    expect(localStorage.getItem("authToken")).toBeNull();
    expect(localStorage.getItem("checkoutContact")).toBeNull();
    expect(screen.queryByDisplayValue("Ali")).toBeNull();
  });
});
