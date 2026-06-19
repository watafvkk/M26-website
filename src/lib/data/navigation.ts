export interface NavLink {
  href: string;
  labelKey: string;
  id: "tune-up" | "dyno-test" | "gallery" | "shop" | "about";
}

export const mainNavLinks: NavLink[] = [
  { href: "/#layanan", labelKey: "nav.tuneUp", id: "tune-up" },
  { href: "/gallery#dyno", labelKey: "nav.dynoTest", id: "dyno-test" },
  { href: "/gallery", labelKey: "nav.gallery", id: "gallery" },
  { href: "/shop", labelKey: "nav.shop", id: "shop" },
  { href: "/#about", labelKey: "nav.about", id: "about" },
];

export function isNavLinkActive(
  link: NavLink,
  pathname: string,
  hash: string,
): boolean {
  switch (link.id) {
    case "tune-up":
      return pathname === "/" && hash === "layanan";
    case "dyno-test":
      return (
        (pathname === "/gallery" && hash === "dyno") ||
        (pathname === "/" && hash === "dyno")
      );
    case "gallery":
      return pathname === "/gallery" && hash !== "dyno";
    case "shop":
      return pathname === "/shop" || pathname.startsWith("/shop/");
    case "about":
      return pathname === "/" && hash === "about";
    default:
      return false;
  }
}
