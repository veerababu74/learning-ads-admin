"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/money";

export default function CheckoutPage() {
  const { total, items, clearCart } = useCart();
  const [placed, setPlaced] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearCart();
    setPlaced(true);
  }

  if (placed) {
    return (
      <div className="container-site py-16 text-center">
        <h1 className="font-display text-4xl">Order placed</h1>
        <p className="mt-3 text-muted">
          This is a dummy checkout. The backend will handle real payments later.
        </p>
        <Link href="/products" className="btn-peach mt-6 inline-block px-5 py-2">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container-site grid gap-8 py-10 lg:grid-cols-2">
      <form onSubmit={onSubmit} className="space-y-4">
        <h1 className="font-display text-4xl">Checkout</h1>
        <input required name="name" placeholder="Full name" className="w-full rounded-xl border border-line bg-transparent px-4 py-2" />
        <input required name="email" type="email" placeholder="Email" className="w-full rounded-xl border border-line bg-transparent px-4 py-2" />
        <input required name="address" placeholder="Shipping address" className="w-full rounded-xl border border-line bg-transparent px-4 py-2" />
        <button type="submit" className="btn-peach px-5 py-2" disabled={items.length === 0}>
          Place dummy order
        </button>
      </form>
      <aside className="h-fit rounded-2xl border border-line p-5">
        <p>{items.length} items</p>
        <p className="mt-2 text-2xl">{formatMoney(total)}</p>
        <p className="mt-2 text-sm text-muted">Dummy total until the backend is connected.</p>
      </aside>
    </div>
  );
}
