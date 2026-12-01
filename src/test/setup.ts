import "@testing-library/jest-dom/vitest";

// Each test starts with an empty cart/session.
beforeEach(() => {
  localStorage.clear();
});
