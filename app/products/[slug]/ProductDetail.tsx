"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { Stars } from "@/components/Stars";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/money";
import type { Product, Testimonial } from "@/lib/types";

export function ProductDetail({
  product,
  related,
  reviews,
}: {
  product: Product;
  related: Product[];
  reviews: Testimonial[];
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const [flavor, setFlavor] = useState(product.flavors[0] ?? "Classic");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(product.gallery[0] ?? product.image);
  const [wishlisted, setWishlisted] = useState(false);
  const [copied, setCopied] = useState(false);

  function addToCart() {
    if (!product.inStock) return;
    addItem(product.id, flavor, quantity);
  }

  function buyNow() {
    addToCart();
    router.push("/checkout");
  }

  async function shareProduct() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <section className="grid md:grid-cols-2">
        <div className="bg-taupe px-4 py-10 text-[#2b211c] md:px-8 lg:px-12">
          <div className="mx-auto flex max-w-xl items-start gap-4">
            <div className="product-frame relative min-h-[320px] flex-1 p-8 md:min-h-[420px]">
              <Image
                src={activeImage}
                alt={product.name}
                width={700}
                height={700}
                className="mx-auto h-[300px] w-full object-contain md:h-[420px]"
                preload
              />
            </div>
            <div className="flex flex-col gap-2 pt-2">
              {product.gallery.map((image) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImage(image)}
                  className={`overflow-hidden rounded-lg border-2 ${
                    activeImage === image ? "border-[#2b211c]" : "border-white/70"
                  }`}
                  aria-label="Show product image"
                >
                  <Image src={image} alt="" width={64} height={64} className="h-14 w-14 object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-ink px-4 py-10 pb-36 text-white md:px-8 lg:px-12">
          <div className="mx-auto max-w-xl">
            <div className="flex items-center justify-between gap-3">
              <Link href="/products" className="text-sm text-muted">
                ← Back to category
              </Link>
              <div className="flex items-center gap-3 text-lg">
                <button
                  type="button"
                  aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  onClick={() => setWishlisted((value) => !value)}
                  className={wishlisted ? "text-peach" : "text-white/80"}
                >
                  {wishlisted ? "♥" : "♡"}
                </button>
                <button
                  type="button"
                  aria-label="Share product"
                  onClick={shareProduct}
                  className="text-white/80"
                >
                  ↗
                </button>
              </div>
            </div>
            {copied ? <p className="mt-2 text-xs text-peach">Link copied</p> : null}
            <div className="mt-4 flex items-center gap-3 text-sm">
              <Stars rating={product.rating} />
              <a href="#reviews" className="text-muted">
                Write a Review
              </a>
            </div>
            <h1 className="font-display mt-3 text-4xl">{product.name}</h1>
            <p className="mt-4 text-sm leading-6 text-muted">{product.description}</p>
            <p className="mt-5 text-2xl font-semibold">
              {formatMoney(product.price)}
              {product.compareAt ? (
                <span className="ml-2 text-base text-muted line-through">
                  {formatMoney(product.compareAt)}
                </span>
              ) : null}
              <span className="ml-2 text-sm font-normal text-muted">Tax included.</span>
            </p>
            <div className="mt-6">
              <p className="text-sm text-muted">Quantity</p>
              <div className="mt-2 inline-flex items-center rounded-md border border-line">
                <button
                  type="button"
                  className="px-3 py-1.5"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="min-w-8 text-center">{quantity}</span>
                <button
                  type="button"
                  className="px-3 py-1.5"
                  onClick={() => setQuantity((value) => value + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
            <label className="mt-4 block text-sm text-muted">
              Flavour
              <select
                className="mt-1 w-full rounded-full border border-line bg-transparent px-4 py-2 text-white"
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
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className="btn-outline px-5 py-3"
                onClick={addToCart}
                disabled={!product.inStock}
              >
                {product.inStock ? "Add to Cart →" : "Sold out"}
              </button>
              <button
                type="button"
                className="btn-peach px-5 py-3"
                onClick={buyNow}
                disabled={!product.inStock}
              >
                Buy it now
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" className="container-site py-12">
        <h2 className="text-center font-display text-3xl">Customer Reviews</h2>
        <div className="mt-4 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-sm">
            <Stars rating={5} />
            <p className="mt-1 text-muted">Be the first to write a review</p>
          </div>
          <button type="button" className="btn-peach px-5 py-2 text-sm">
            Write a review
          </button>
        </div>
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="text-sm text-peach">Chocolate</p>
            <h3 className="font-display mt-2 text-3xl">Immerse yourself in the chocolate flavor</h3>
            <p className="mt-3 text-muted">
              With our chocolate website, you can find all the delicious treats you need to satisfy
              your sweet tooth. From candy to coffee drinks, we have something for everyone.
            </p>
            <Link href="/products" className="btn-peach mt-4 inline-block px-4 py-2">
              Chocolate Shop
            </Link>
          </div>
          <Image
            src="/images/stacked-chocolate.jpg"
            alt="Stacked chocolate"
            width={800}
            height={500}
            className="h-64 w-full rounded-2xl object-cover"
          />
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article key={review.name} className="rounded-2xl border border-line p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">{review.rating >= 4.5 ? "Excellent!" : "Great Product!"}</p>
                <p className="text-sm text-peach">
                  <Stars rating={review.rating} /> {review.rating.toFixed(1)}/5.0
                </p>
              </div>
              <p className="mt-3 text-sm text-muted">{review.quote}</p>
              <div className="mt-4 flex items-center gap-3">
                <Image
                  src={review.avatar}
                  alt={review.name}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <p className="text-sm">
                  {review.name}, {review.role}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container-site pb-24">
        <h2 className="font-display text-3xl">
          Immerse yourself
          <br />
          in the chocolate flavor
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 border-t border-line bg-ink/95 py-3">
        <div className="container-site flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image src={product.image} alt="" width={40} height={40} className="h-10 w-10 rounded object-cover" />
            <div>
              <p className="text-sm">{product.name}</p>
              <p className="text-xs text-peach">{formatMoney(product.price)}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              className="rounded-full border border-line bg-transparent px-3 py-2 text-sm"
              value={flavor}
              onChange={(event) => setFlavor(event.target.value)}
            >
              {product.flavors.map((option) => (
                <option key={option} value={option} className="bg-ink">
                  {option}
                </option>
              ))}
            </select>
            <div className="inline-flex items-center rounded-full border border-line text-sm">
              <button
                type="button"
                className="px-3 py-2"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="min-w-6 text-center">{quantity}</span>
              <button
                type="button"
                className="px-3 py-2"
                onClick={() => setQuantity((value) => value + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button type="button" className="btn-peach px-4 py-2 text-sm" onClick={addToCart}>
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
