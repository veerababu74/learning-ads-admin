import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Stars } from "@/components/Stars";
import { blogPosts, getProducts, testimonials } from "@/lib/data";

export default function HomePage() {
  const products = getProducts();
  const featured = products.slice(0, 6);
  const goodness = products.slice(0, 4);
  const favorites = products.slice(2, 4);
  const posts = blogPosts.slice(0, 4);
  const heroProducts = products.slice(0, 2);

  return (
    <div>
      <section className="relative min-h-[640px] overflow-hidden">
        <Image
          src="/images/banner.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="hero-bg object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/35" />
        <div className="container-site relative grid items-center gap-10 py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="hero-copy">
            <h1 className="font-display max-w-xl text-5xl leading-tight md:text-6xl">
              Immerse yourself in the chocolate flavor
            </h1>
            <p className="mt-5 max-w-lg text-muted">
              With our chocolate website, you can find all the delicious treats you
              need to satisfy your sweet tooth. From candy to coffee drinks, we have
              something for everyone.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-peach px-6 py-3">
                Chocolate Shop
              </Link>
              <Link href="/products/mudcake-milk-chocolate" className="btn-outline px-6 py-3">
                Super offer
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {heroProducts.map((product) => (
              <div key={product.id} className="hero-card h-full">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <Reveal>
        <section className="container-site grid items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl md:text-5xl">Taste the best chocolate in the world</h2>
            <p className="mt-4 max-w-lg text-muted">
              Discover handcrafted chocolate made from cocoa beans, from daily treats
              to celebration cakes delivered across India.
            </p>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-4">
              <div>
                <p className="font-display text-4xl text-peach">4+</p>
                <p className="text-xs text-muted">Chocolate</p>
              </div>
              <div>
                <p className="font-display text-4xl text-peach">6+</p>
                <p className="text-xs text-muted">Cacao Beans</p>
              </div>
              <div>
                <p className="font-display text-4xl text-peach">4+</p>
                <p className="text-xs text-muted">Milk</p>
              </div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[1.5rem]">
            <Image
              src="/images/cake.jpg"
              alt="Chocolate cake with dripping ganache"
              width={800}
              height={600}
              className="h-[380px] w-full object-cover transition duration-700 hover:scale-105"
            />
          </div>
        </section>
      </Reveal>

      <section className="container-site py-8">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl">The Ultimate Guide to Chocolate</h2>
            <Link href="/products" className="text-sm text-peach">
              View all
            </Link>
          </div>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={index * 70}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="relative my-12 min-h-[320px] overflow-hidden">
          <Image
            src="/images/cocoa.jpg"
            alt=""
            fill
            sizes="100vw"
            className="hero-bg object-cover"
          />
          <div className="absolute inset-0 bg-black/55" />
          <div className="relative grid min-h-[320px] place-items-center px-4 text-center">
            <div>
              <h2 className="font-display text-4xl md:text-5xl">
                All you need is chocolate,
                <br />
                now get started
              </h2>
              <Link href="/products" className="btn-peach mt-6 inline-block px-6 py-3">
                See more
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      <section className="container-site py-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display max-w-xl text-4xl">
              Get the goodness of chocolate, without the sugar
            </h2>
            <Link href="/products" className="btn-peach px-5 py-2 text-sm">
              Shop now
            </Link>
          </div>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {goodness.map((product, index) => (
            <Reveal key={product.id} delay={index * 70}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Reveal>
            <Link href="/products" className="promo-tile relative block min-h-56 overflow-hidden rounded-2xl">
              <Image src="/images/truffles.jpg" alt="Your favorite deals" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/25 to-transparent p-5">
                <span className="font-display text-2xl">Your favorite deals</span>
                <span className="btn-peach mt-3 inline-block w-fit px-4 py-1 text-sm">Shop now</span>
              </span>
            </Link>
          </Reveal>
          <Reveal delay={80}>
            <Link href="/blog" className="promo-tile relative block min-h-56 overflow-hidden rounded-2xl">
              <Image src="/images/stacked-chocolate.jpg" alt="Chocolate notes" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/25 to-transparent p-5">
                <span className="font-display text-2xl">Chocolate notes</span>
                <span className="btn-peach mt-3 inline-block w-fit px-4 py-1 text-sm">Shop now</span>
              </span>
            </Link>
          </Reveal>
          <Reveal delay={160}>
            <Link href="/products" className="promo-tile relative block min-h-56 overflow-hidden rounded-2xl">
              <Image src="/images/blog-hero.jpg" alt="Gift boxes" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/25 to-transparent p-5">
                <span className="font-display text-2xl">Gift boxes</span>
                <span className="btn-peach mt-3 inline-block w-fit px-4 py-1 text-sm">Shop now</span>
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <Reveal>
        <section className="container-site grid items-center gap-8 py-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] bg-taupe p-8 text-[#2b211c]">
            <h2 className="font-display text-3xl">
              Your favorite chocolate – now with 50% less sugar
            </h2>
            <p className="mt-3">
              A lighter everyday bar with the same cocoa depth, made for Indian
              evenings and gifting.
            </p>
            <Link href="/products" className="mt-6 inline-block rounded-full bg-[#2b211c] px-5 py-2 text-white">
              Shop now
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {favorites.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="container-site grid items-center gap-8 py-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl">How to buy chocolate</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Browse the shop, pick a flavour, and checkout in rupees. Dummy orders
              stay on this site until the backend is added.
            </p>
            <Link href="/products" className="btn-peach mt-6 inline-block px-5 py-2 text-sm">
              Shop now
            </Link>
          </div>
          <div className="overflow-hidden rounded-2xl">
            <Image
              src="/images/gift.jpg"
              alt="Chocolate truffles"
              width={800}
              height={420}
              className="h-56 w-full object-cover transition duration-700 hover:scale-105"
            />
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="container-site grid items-center gap-8 py-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl">
            <Image
              src="/images/hero-mudcake.jpg"
              alt="Chocolate mudcake"
              width={800}
              height={420}
              className="h-56 w-full object-cover transition duration-700 hover:scale-105"
            />
          </div>
          <div>
            <h2 className="font-display text-3xl">Shop chocolate now</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              From celebration cakes to sharing bars, pick a treat and we will pack
              it for delivery across India.
            </p>
            <Link href="/products" className="btn-peach mt-6 inline-block px-5 py-2 text-sm">
              Shop now
            </Link>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="container-site py-14 text-center">
          <h2 className="font-display text-3xl">Subscribe newsletter and get ~20% off</h2>
          <form className="mx-auto mt-6 flex max-w-lg overflow-hidden rounded-full border border-line">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-transparent px-5 py-3 outline-none"
            />
            <button type="submit" className="btn-peach px-6">
              Subscribe
            </button>
          </form>
        </section>
      </Reveal>

      <section className="container-site py-8">
        <Reveal>
          <h2 className="font-display text-3xl">The best chocolate around</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {posts.map((post, index) => (
            <Reveal key={post.slug} delay={index * 70}>
              <Link href={`/blog/${post.slug}`} className="blog-card relative block h-72 overflow-hidden rounded-2xl">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover"
                />
                <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black via-black/30 to-transparent p-4">
                  <span className="text-xs text-peach">{post.date}</span>
                  <span className="mt-2 font-medium">{post.title}</span>
                  <span className="mt-2 text-sm text-peach">Read more</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-site py-12">
        <Reveal>
          <h2 className="font-display text-3xl">Testimonials</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {testimonials.map((item, index) => (
            <Reveal key={item.name} delay={index * 90}>
              <article className="rounded-2xl border border-line p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={item.avatar}
                      alt={item.name}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted">{item.role}</p>
                    </div>
                  </div>
                  <Stars rating={item.rating} />
                </div>
                <p className="mt-3 text-sm text-muted">{item.quote}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
