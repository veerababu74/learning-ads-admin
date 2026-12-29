import Link from "next/link";
import { ProductsClient } from "./ProductsClient";

export default function ProductsPage() {
  return (
    <div>
      <div className="bg-taupe py-10 text-[#2b211c]">
        <div className="container-site">
          <Link href="/" className="text-sm">
            ← Back to Home
          </Link>
          <h1 className="font-display mt-2 text-4xl">Products</h1>
        </div>
      </div>
      <ProductsClient />
    </div>
  );
}
