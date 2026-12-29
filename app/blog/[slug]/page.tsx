import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/data";
import { CommentForm } from "./CommentForm";

export function generateStaticParams() {
  return getBlogPosts().map((post) => ({ slug: post.slug }));
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<BlogPostFallback />}>
      <BlogPostContent params={params} />
    </Suspense>
  );
}

async function BlogPostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();
  const recent = getBlogPosts().filter((item) => item.slug !== post.slug).slice(0, 2);

  return (
    <div>
      <section className="relative">
        <Image src="/images/blog-hero.jpg" alt="" width={1600} height={400} className="h-48 w-full object-cover opacity-60" />
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <Link href="/blog" className="text-sm">
              ← Back to Home
            </Link>
            <h1 className="font-display mt-2 max-w-3xl text-3xl md:text-4xl">{post.title}</h1>
            <p className="mt-3 text-sm">
              {post.category} · {post.date}
            </p>
          </div>
        </div>
      </section>
      <div className="container-site grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
        <article>
          <Image src={post.image} alt={post.title} width={1000} height={600} className="h-80 w-full rounded-2xl object-cover" />
          <p className="mt-4 text-sm text-muted">
            WorkDo · {post.date} · {post.comments} Comments · {post.shares} Share
          </p>
          <h2 className="font-display mt-3 text-3xl">{post.title}</h2>
          <p className="mt-3 font-medium">{post.excerpt}</p>
          {post.content.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-sm leading-7 text-muted">
              {paragraph}
            </p>
          ))}
          <Image
            src="/images/stacked-chocolate.jpg"
            alt="Chocolate pieces"
            width={1000}
            height={600}
            className="mt-6 h-72 w-full rounded-2xl object-cover"
          />
          <blockquote className="mt-6 border-l-4 border-peach pl-4 text-lg">
            Chocolate has long been linked to positive emotions and acts as a mood enhancer.
          </blockquote>
        </article>
        <aside className="space-y-5">
          <div>
            <h2 className="font-display text-2xl">Recent Articles</h2>
            <div className="mt-4 space-y-4">
              {recent.map((item) => (
                <Link key={item.slug} href={`/blog/${item.slug}`} className="block overflow-hidden rounded-2xl bg-panel">
                  <Image src={item.image} alt={item.title} width={400} height={220} className="h-32 w-full object-cover" />
                  <div className="p-3">
                    <p className="text-sm">{item.title}</p>
                    <p className="mt-2 text-xs text-muted">{item.date}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line p-4">
            <p className="font-medium">Categories</p>
            <p className="mt-2 text-sm text-muted">Article</p>
          </div>
          <div>
            <p className="font-medium">2 comments</p>
            <div className="mt-3 space-y-3 text-sm">
              <div className="rounded-2xl border border-line p-3">
                <p>Tham Ckey</p>
                <p className="text-xs text-muted">July 7, 2023</p>
                <p className="mt-1">good</p>
              </div>
              <div className="rounded-2xl border border-line p-3">
                <p>Abc</p>
                <p className="text-xs text-muted">November 21, 2022</p>
                <p className="mt-1">feeling</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-line p-4">
            <p className="font-medium">Leave a Comment</p>
            <CommentForm />
          </div>
        </aside>
      </div>
    </div>
  );
}

function BlogPostFallback() {
  return (
    <div className="container-site py-16">
      <p className="text-sm text-muted">Loading article...</p>
    </div>
  );
}
