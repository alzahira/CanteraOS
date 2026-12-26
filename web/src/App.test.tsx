import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "@/App";

describe("CanteraOS Web Core Shell", () => {
  it("renders login screen when unauthenticated", () => {
    window.history.pushState({}, "", "/banquillo");
    render(<App />);
    expect(screen.getByRole("heading", { name: /CanteraOS/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Iniciar sesión/i })).toBeInTheDocument();
  });
});
