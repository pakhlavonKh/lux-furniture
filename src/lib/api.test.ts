import { ApiError, apiFetch } from "@/lib/api";
import { vi } from "vitest";

const answer = (body: string, status: number, type: string) =>
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(body, { status, headers: { "content-type": type } }));

const failure = (): Promise<ApiError> => apiFetch("/api/products").then(
  () => Promise.reject(new Error("must fail")),
  (error) => error
);

describe("apiFetch", () => {
  beforeEach(() => localStorage.setItem("authToken", "token"));
  afterEach(() => vi.restoreAllMocks());

  it("takes a page of the static host for a missing server, whatever its status", async () => {
    for (const status of [200, 401, 404]) {
      answer("<!doctype html>", status, "text/html; charset=UTF-8");
      const error = await failure();
      expect(error).toMatchObject({ status: 0, isUnavailable: true });
      // Nobody has refused the session, so it stays.
      expect(localStorage.getItem("authToken")).toBe("token");
    }
  });

  it("knows a server that is down behind its proxy", async () => {
    answer("<h1>502 Bad Gateway</h1>", 502, "text/html");
    expect(await failure()).toMatchObject({ status: 502, isUnavailable: true });
  });

  it("passes on what the API says", async () => {
    answer('{"message":"gone","code":"PRODUCT_UNAVAILABLE"}', 404, "application/json");
    expect(await failure()).toMatchObject({ status: 404, code: "PRODUCT_UNAVAILABLE", isUnavailable: false });
    answer('{"message":"expired"}', 401, "application/json");
    expect((await failure()).status).toBe(401);
    expect(localStorage.getItem("authToken")).toBeNull();
    answer('{"data":[1]}', 200, "application/json");
    expect(await apiFetch("/api/products")).toEqual({ data: [1] });
  });
});
