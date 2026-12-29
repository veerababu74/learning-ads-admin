"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/money";

const nav = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/blog", label: "Blog" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About Us" },
];

export function Header() {
  const { total } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1a1412]/95 text-white backdrop-blur">
      <div className="container-site flex items-center justify-between gap-4 py-4">
        <Link href="/" className="text-xl font-semibold tracking-tight text-peach">
          chocolate
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm text-white/80 hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="rounded-full bg-peach px-4 py-2 text-sm font-semibold text-[#2a1c16]"
          >
            Cart · {formatMoney(total)}
          </Link>
          <button
            type="button"
            className="md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
        </div>
      </div>
      {open ? (
        <nav className="container-site flex flex-col gap-3 pb-4 md:hidden">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
