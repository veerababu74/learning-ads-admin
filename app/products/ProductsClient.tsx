"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { brands, flavors, getProducts } from "@/lib/data";

const PAGE_SIZE = 8;

export function ProductsClient() {
  const products = getProducts();
  const [availability, setAvailability] = useState<"all" | "in" | "out">("all");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const next = products.filter((product) => {
      if (availability === "in" && !product.inStock) return false;
      if (availability === "out" && product.inStock) return false;
      if (selectedBrands.length && !selectedBrands.includes(product.brand)) return false;
      if (
        selectedFlavors.length &&
        !product.flavors.some((flavor) => selectedFlavors.includes(flavor))
      ) {
        return false;
      }
      if (product.price > maxPrice) return false;
      return true;
    });

    if (sort === "price-asc") next.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") next.sort((a, b) => b.price - a.price);
    if (sort === "name" || sort === "featured") {
      next.sort((a, b) => a.name.localeCompare(b.name));
    }
    return next;
  }, [availability, maxPrice, products, selectedBrands, selectedFlavors, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggle(list: string[], value: string, setter: (value: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    setPage(1);
  }

  return (
    <div className="container-site grid gap-8 py-10 lg:grid-cols-[260px_1fr]">
      <aside className="h-fit rounded-2xl border border-line p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Filters</h2>
          <button
            type="button"
            className="text-xs text-peach"
            onClick={() => {
              setAvailability("all");
              setSelectedBrands([]);
              setSelectedFlavors([]);
              setMaxPrice(5000);
              setPage(1);
            }}
          >
            Reset
          </button>
        </div>
        <p className="text-sm font-medium">Availability</p>
        <div className="mt-2 space-y-2 text-sm">
          <label className="flex gap-2">
            <input
              type="radio"
              checked={availability === "in"}
              onChange={() => {
                setAvailability("in");
                setPage(1);
              }}
            />
            In stock
          </label>
          <label className="flex gap-2">
            <input
              type="radio"
              checked={availability === "out"}
              onChange={() => {
                setAvailability("out");
                setPage(1);
              }}
            />
            Out of stock
          </label>
        </div>
        <p className="mt-5 text-sm font-medium">Price</p>
        <input
          type="range"
          min={500}
          max={5000}
          value={maxPrice}
          onChange={(event) => {
            setMaxPrice(Number(event.target.value));
            setPage(1);
          }}
          className="mt-2 w-full"
        />
        <p className="text-xs text-muted">Up to ₹{maxPrice}</p>
        <p className="mt-5 text-sm font-medium">Brand</p>
        <div className="mt-2 max-h-40 space-y-2 overflow-auto text-sm">
          {brands.map((brand) => (
            <label key={brand} className="flex gap-2">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggle(selectedBrands, brand, setSelectedBrands)}
              />
              {brand}
            </label>
          ))}
        </div>
        <p className="mt-5 text-sm font-medium">Flavor</p>
        <div className="mt-2 max-h-40 space-y-2 overflow-auto text-sm">
          {flavors.map((flavor) => (
            <label key={flavor} className="flex gap-2">
              <input
                type="checkbox"
                checked={selectedFlavors.includes(flavor)}
                onChange={() => toggle(selectedFlavors, flavor, setSelectedFlavors)}
              />
              {flavor}
            </label>
          ))}
        </div>
      </aside>
      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-muted">Home / Products</p>
          <label className="text-sm">
            Sort by
            <select
              className="ml-2 rounded-full border border-line bg-transparent px-3 py-1"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="featured">Alphabetically, A-Z</option>
              <option value="name">Name</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              className={`h-8 w-8 rounded-full border ${
                page === index + 1 ? "border-peach bg-peach text-ink" : "border-line"
              }`}
              onClick={() => setPage(index + 1)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <h2 className="font-display mt-12 text-3xl">Immerse yourself in the chocolate flavor</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={`related-${product.id}`} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
