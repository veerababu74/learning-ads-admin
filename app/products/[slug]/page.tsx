import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProductBySlug, getProducts, getRelatedProducts, testimonials } from "@/lib/data";
import { ProductDetail } from "./ProductDetail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return { title: product ? `${product.name} | Chocolate` : "Chocolate" };
}

export function generateStaticParams() {
  return getProducts().map((product) => ({ slug: product.slug }));
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProductPageFallback />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <ProductDetail
      product={product}
      related={getRelatedProducts(product.slug)}
      reviews={testimonials}
    />
  );
}

function ProductPageFallback() {
  return (
    <section className="grid md:grid-cols-2">
      <div className="min-h-[420px] bg-taupe" />
      <div className="min-h-[420px] bg-ink px-4 py-10 md:px-8 lg:px-12">
        <p className="text-sm text-muted">Loading product...</p>
      </div>
    </section>
  );
}
