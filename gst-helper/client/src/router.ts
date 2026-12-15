import { useEffect, useState } from "react";

export const PAGES = [
  // Public Marketing Site Pages
  "home",
  "features",
  "solutions",
  "pricing",
  "about",
  "contact",
  "login",
  "register",
  
  // Role Dashboard Entry Pages
  "dashboard", // BUSINESS_USER dashboard
  "accountant-dashboard", // ACCOUNTANT dashboard
  "admin-dashboard", // SUPER_ADMIN dashboard

  // Core App Flow Pages (Preserved)
  "new",
  "upload",
  "processing",
  "results",
  "errors",
  "downloads",
  "help",
] as const;

export type Page = (typeof PAGES)[number];

const read = (): Page => {
  const h = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  // Default to public home if landing on root
  if (!h || h === "") return "home";
  return (PAGES as readonly string[]).includes(h) ? (h as Page) : "home";
};

export const go = (p: Page): void => {
  window.location.hash = `/${p}`;
};

export function usePage(): Page {
  const [p, setP] = useState<Page>(read);
  useEffect(() => {
    const f = (): void => setP(read());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return p;
}

