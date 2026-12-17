"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { DiscordIcon } from "./discord-icon";
import { DISCORD, SITE_NAME } from "@/lib/site";

type NavLink = [label: string, href: string];
type NavItem = NavLink | [label: string, children: NavLink[]];

const links: NavItem[] = [
  ["About Us", "/#about"],
  ["Team", "/#team"],
  [
    "Event",
    [
      ["Calendar", "/event"],
      ["Our Convoys", "/event/convoys"],
    ],
  ],
  ["Offers", "/#offers"],
  ["Partners", "/#partners"],
  ["FAQ", "/#faq"],
];

const linkClass = "text-sm text-white/80 hover:text-white aria-[current=page]:text-[#FFBE00]";

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== "/") return;
    const url = new URL(location.href);
    const section = url.searchParams.get("section");
    const target = section && document.getElementById(section);
    if (target) {
      target.scrollIntoView();
      url.searchParams.delete("section");
      window.history.replaceState(window.history.state, "", url);
    }
  }, [pathname]);

  const [menu, setMenu] = useState<string | null>(null);
  useEffect(() => setMenu(null), [pathname]);
  useEffect(() => {
    if (!menu) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        // Keep the keyboard position: the focused submenu link is about to unmount.
        const wrapper = document.activeElement?.closest("[data-nav-menu]");
        wrapper?.querySelector<HTMLButtonElement>("button")?.focus();
        setMenu(null);
        return;
      }
      if (event.target instanceof Element && event.target.closest("[data-nav-menu]")) return;
      setMenu(null);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [menu]);

  function link([label, href]: NavLink, className = linkClass) {
    return (
      <Link
        key={href}
        href={href}
        onClick={() => {
          setOpen(false);
          setMenu(null);
        }}
        aria-current={pathname === href ? "page" : undefined}
        className={className}
      >
        {label}
      </Link>
    );
  }

  function navLinks(scope: "desktop" | "mobile") {
    return links.map(([label, target]) => {
      if (typeof target === "string") return link([label, target]);
      const active = target.some(([, href]) => pathname === href);
      return (
        <div key={label} className="relative" data-nav-menu>
          <button
            type="button"
            aria-expanded={menu === label}
            aria-controls={`menu-${scope}-${label}`}
            onClick={() => setMenu(menu === label ? null : label)}
            className={`inline-flex items-center gap-1 text-sm hover:text-white ${active ? "text-[#FFBE00]" : "text-white/80"}`}
          >
            {label}
            <ChevronDown size={14} aria-hidden className={menu === label ? "rotate-180" : undefined} />
          </button>
          {menu === label && (
            <div
              id={`menu-${scope}-${label}`}
              className="mt-3 flex flex-col gap-3 pl-4 lg:absolute lg:left-1/2 lg:top-full lg:min-w-40 lg:-translate-x-1/2 lg:rounded-2xl lg:border lg:border-white/10 lg:bg-[#0d0c0c] lg:p-4 lg:pl-4 lg:shadow-2xl"
            >
              {target.map((child) => link(child, `${linkClass} whitespace-nowrap`))}
            </div>
          )}
        </div>
      );
    });
  }
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-6 md:px-12 md:py-6">
      <div className="liquid-glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-6 py-3">
        <Link href="/" onClick={() => setOpen(false)}>
          <img src="/Logo.png" alt={SITE_NAME} className="h-8 w-auto sm:h-9" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {navLinks("desktop")}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-medium text-black hover:bg-gray-200 sm:inline-flex"
          >
            <DiscordIcon className="h-4 w-4" />
            Discord
          </a>
          <button
            type="button"
            className="liquid-glass rounded-full p-2 lg:hidden"
            aria-controls="mobile-menu"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="liquid-glass mt-2 flex flex-col gap-5 rounded-2xl p-6 lg:hidden"
        >
          {navLinks("mobile")}
          <a href={DISCORD} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
            <DiscordIcon className="h-4 w-4" />
            Discord
          </a>
        </nav>
      )}
    </header>
  );
}
