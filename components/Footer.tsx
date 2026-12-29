import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto bg-taupe text-[#2b211c]">
      <div className="container-site grid gap-8 py-10 md:grid-cols-4">
        <div>
          <p className="text-xl font-semibold">chocolate</p>
          <p className="mt-3 text-sm leading-6">
            Enjoy delicious chocolate every day with our chocolate website. Our
            food product made from cocoa beans, consumed as candy and used to make
            beverages.
          </p>
          <p className="mt-4 text-xs tracking-wide">UPI · RuPay · Visa · Mastercard</p>
        </div>
        <div>
          <p className="font-semibold">Navigation :</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/about">Shipping & Delivery</Link>
            </li>
            <li>
              <Link href="/about">privacy policy</Link>
            </li>
            <li>
              <Link href="/about">Contact</Link>
            </li>
            <li>
              <Link href="/about">terms & conditions</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">About us:</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/products">Strawberry Choco</Link>
            </li>
            <li>
              <Link href="/products">Lindt Chocolate</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Share:</p>
          <p className="mt-3 text-sm">Instagram · Messenger · Pinterest · X</p>
        </div>
      </div>
      <p className="container-site pb-6 text-xs">
        © 2026, Chocolate WorkDo. Powered by WorkDo.io
      </p>
    </footer>
  );
}
