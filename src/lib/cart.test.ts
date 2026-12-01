import { addToCart, MAX_QUANTITY, readCart, removeFromCart, setCartQuantity } from "@/lib/cart";

const item = {
  productId: "p1",
  slug: "desk",
  name: "Стол",
  price: 1000,
  image: "",
  variantSku: "SKU-1",
};

describe("cart", () => {
  it("merges the same variant and caps the quantity", () => {
    addToCart(item, 2);
    addToCart(item, 3);
    expect(readCart()).toHaveLength(1);
    expect(readCart()[0]).toMatchObject({ id: "p1:SKU-1", quantity: 5 });

    addToCart(item, 500);
    expect(readCart()[0].quantity).toBe(MAX_QUANTITY);
  });

  it("updates and removes lines", () => {
    addToCart(item, 1);
    addToCart({ ...item, variantSku: "SKU-2" }, 1);
    setCartQuantity("p1:SKU-1", 4);
    expect(readCart().find((i) => i.id === "p1:SKU-1")?.quantity).toBe(4);
    setCartQuantity("p1:SKU-1", 0);
    expect(readCart().map((i) => i.id)).toEqual(["p1:SKU-2"]);
    removeFromCart("p1:SKU-2");
    expect(readCart()).toEqual([]);
  });

  it("survives corrupted storage and old cart formats", () => {
    localStorage.setItem("cart", "{not json");
    expect(readCart()).toEqual([]);

    // Format written by the previous version of the site (no productId field).
    localStorage.setItem("cart", JSON.stringify([{ id: "abc:SKU", slug: "x", name: "X", price: 5, image: "", quantity: 2 }]));
    expect(readCart()[0]).toMatchObject({ productId: "abc", variantSku: "SKU", quantity: 2 });
  });
});
