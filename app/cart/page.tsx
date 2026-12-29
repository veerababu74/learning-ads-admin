"use client";

import Image from "next/image";
import Link from "next/link";
import { GIFT_WRAP_INR, useCart } from "@/lib/cart-context";
import { getProductById } from "@/lib/data";
import { formatMoney } from "@/lib/money";

export default function CartPage() {
  const { items, subtotal, total, giftWrap, setGiftWrap, setQuantity, removeItem } = useCart();

  return (
    <div className="container-site py-10">
      <Link href="/products" className="text-sm text-muted">
        ← Continue shopping
      </Link>
      <h1 className="font-display mt-3 text-4xl">Your cart</h1>
      {items.length === 0 ? (
        <p className="mt-8 text-muted">Your cart is empty. Add a chocolate from the shop.</p>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
          <div>
            <div className="hidden grid-cols-[80px_1fr_90px_120px_90px_40px] gap-3 text-xs uppercase text-muted md:grid">
              <span>Product image</span>
              <span>Product name</span>
              <span>Price</span>
              <span>Quantity</span>
              <span>Total</span>
              <span />
            </div>
            <div className="mt-4 space-y-5">
              {items.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.flavor}`}
                    className="grid items-center gap-3 md:grid-cols-[80px_1fr_90px_120px_90px_40px]"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={80}
                      height={80}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-xs text-muted">{product.category}</p>
                      <p>{product.name}</p>
                      <p className="text-xs text-muted">Flavour: {item.flavor}</p>
                    </div>
                    <p>{formatMoney(product.price)}</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="h-7 w-7 rounded-full border border-line"
                        onClick={() => setQuantity(item.productId, item.flavor, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="h-7 w-7 rounded-full border border-line"
                        onClick={() => setQuantity(item.productId, item.flavor, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <p>{formatMoney(product.price * item.quantity)}</p>
                    <button
                      type="button"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => removeItem(item.productId, item.flavor)}
                    >
                      🗑
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 flex items-center justify-between rounded-full bg-taupe px-5 py-3 text-[#2b211c]">
              <p>Add a Gift Wrap to your order, For {formatMoney(GIFT_WRAP_INR)}</p>
              <button
                type="button"
                className="rounded-full border border-[#2b211c] px-4 py-1 text-sm"
                onClick={() => setGiftWrap(!giftWrap)}
              >
                {giftWrap ? "Remove Gift Wrap" : "Add A Gift Wrap"}
              </button>
            </div>
          </div>
          <aside className="space-y-4">
            <label className="block text-sm">
              Order special instructions
              <textarea
                className="mt-2 h-24 w-full rounded-xl border border-line bg-transparent p-3"
                placeholder="Order special instructions"
              />
            </label>
            <div className="rounded-2xl border border-line p-4">
              <p>Subtotal {formatMoney(subtotal)}</p>
              {giftWrap ? <p className="mt-1 text-sm">Gift wrap {formatMoney(GIFT_WRAP_INR)}</p> : null}
              <p className="mt-2 text-sm text-muted">Taxes and shipping calculated at checkout</p>
              <p className="mt-3 font-semibold">Total {formatMoney(total)}</p>
              <Link href="/checkout" className="btn-peach mt-4 inline-block px-4 py-2">
                Proceed To Checkout
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
