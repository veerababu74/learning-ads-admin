import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ | Chocolate",
};

const faqs = [
  {
    q: "Do you ship chocolate across India?",
    a: "Yes. Delivery coverage and charges will come from the backend later. This page uses dummy answers for now.",
  },
  {
    q: "Can I add a gift wrap?",
    a: "Yes. The cart page includes a dummy gift-wrap option for ₹199.",
  },
  {
    q: "Are prices in rupees?",
    a: "Yes. This store is India-only, so every price is shown in INR.",
  },
  {
    q: "How long does delivery take?",
    a: "Most dummy orders are shown as 2-5 days. Live timelines will come from the backend.",
  },
  {
    q: "Can I change a flavour after ordering?",
    a: "Flavour is chosen on the product page before checkout. Changes after payment will be handled later.",
  },
  {
    q: "Do you offer sugar-free chocolate?",
    a: "Yes. Look for the lighter bars marked with less sugar on the home page.",
  },
  {
    q: "How should I store chocolate at home?",
    a: "Keep it cool, dry, and away from sunlight so the cocoa butter stays glossy.",
  },
  {
    q: "Can I buy chocolate as a gift?",
    a: "Yes. Gift boxes and celebration cakes are in the shop, and gift wrap can be added in the cart.",
  },
  {
    q: "How do I contact the shop?",
    a: "Use the About Us page for hours. Live contact details will come from the backend.",
  },
];

export default function FaqPage() {
  return (
    <div>
      <section className="bg-taupe py-20 text-white">
        <div className="container-site">
          <h1 className="font-display text-5xl md:text-6xl">Faq&apos;s</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/90">
            People will always seek help and advice. They are unwilling to pick up
            the phone, walk into a store, or wait hours for that information or
            insight to become accessible.
          </p>
        </div>
      </section>
      <section className="bg-ink py-16">
        <div className="container-site">
          <h2 className="font-display text-4xl text-white">About Shop</h2>
          <div className="mt-8 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {faqs.map((item) => (
              <details key={item.q} className="faq-item rounded-2xl border border-white/25 px-5 py-3">
                <summary className="cursor-pointer list-none pr-6 text-sm font-medium text-white">
                  {item.q}
                </summary>
                <p className="mt-3 text-sm leading-6 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
