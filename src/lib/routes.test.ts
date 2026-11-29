import { describe, expect, it } from "vitest";
import { isProtectedPath, safeNextPath } from "./routes";

describe("safeNextPath", () => {
  it("keeps normal in-site paths", () => {
    expect(safeNextPath("/collection?view=grid")).toBe("/collection?view=grid");
  });
  it("falls back to the dashboard for missing values", () => {
    expect(safeNextPath(null)).toBe("/dashboard");
    expect(safeNextPath("")).toBe("/dashboard");
  });
  it("blocks links to other sites", () => {
    expect(safeNextPath("//evil.com")).toBe("/dashboard");
    expect(safeNextPath("https://evil.com")).toBe("/dashboard");
  });
});

describe("isProtectedPath", () => {
  it("protects the app pages and their children", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/collection/123")).toBe(true);
  });
  it("leaves public pages open", () => {
    expect(isProtectedPath("/")).toBe(false);
    expect(isProtectedPath("/u/demo")).toBe(false);
    expect(isProtectedPath("/dashboardx")).toBe(false);
  });
});
