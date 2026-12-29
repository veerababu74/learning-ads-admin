"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/money";
import type { Product } from "@/lib/types";
import { Stars } from "./Stars";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [flavor, setFlavor] = useState(product.flavors[0] ?? "Classic");
  const timer = product.saleEndsAt ? "Limited offer" : null;

  return (
    <article className="product-card flex h-full min-w-0 flex-col rounded-2xl border border-line bg-[#141414] p-3">
      <div className="relative mb-3 overflow-hidden rounded-xl bg-black">
        {product.badge ? (
          <span className="absolute left-2 top-2 z-10 rounded-full bg-black/70 px-2 py-1 text-[10px] uppercase tracking-wide">
            {product.badge}
          </span>
        ) : null}
        <Link href={`/products/${product.slug}`}>
          <Image
            src={product.image}
            alt={product.name}
            width={420}
            height={280}
            className="h-36 w-full object-cover"
          />
        </Link>
        {timer ? (
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/80 px-2 py-1 text-[10px]">
            {timer}
          </span>
        ) : null}
      </div>
      <p className="text-xs text-muted">{product.category}</p>
      <Link
        href={`/products/${product.slug}`}
        className="mt-1 line-clamp-2 min-h-[2.75rem] font-medium leading-snug"
      >
        {product.name}
      </Link>
      <div className="mt-1 text-sm">
        <Stars rating={product.rating} />
      </div>
      <label className="mt-3 block text-xs text-muted">
        Flavour
        <select
          className="mt-1 w-full rounded-full border border-line bg-transparent px-3 py-1 text-sm text-white"
          value={flavor}
          onChange={(event) => setFlavor(event.target.value)}
        >
          {product.flavors.map((option) => (
            <option key={option} value={option} className="bg-ink">
              {option}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <p className="min-w-0 text-sm leading-tight">
          <span className="block whitespace-nowrap">{formatMoney(product.price)}</span>
          {product.compareAt ? (
            <span className="block text-xs text-muted line-through">
              {formatMoney(product.compareAt)}
            </span>
          ) : (
            <span className="block text-xs invisible" aria-hidden>
              ₹0
            </span>
          )}
        </p>
        <button
          type="button"
          className="btn-outline shrink-0 whitespace-nowrap px-3 py-1.5 text-xs"
          onClick={() => addItem(product.id, flavor)}
          disabled={!product.inStock}
        >
          {product.inStock ? "Add to Cart" : "Sold out"}
        </button>
      </div>
    </article>
  );
}
