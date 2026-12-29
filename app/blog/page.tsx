import Image from "next/image";
import Link from "next/link";
import { getBlogPosts } from "@/lib/data";

export default function BlogPage() {
  const posts = getBlogPosts();

  return (
    <div className="container-site py-10">
      <h1 className="font-display text-4xl">Shop journal</h1>
      <p className="mt-2 text-muted">Stories, recipes, and chocolate notes.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="overflow-hidden rounded-2xl border border-line">
            <Image src={post.image} alt={post.title} width={800} height={420} className="h-52 w-full object-cover" />
            <div className="p-5">
              <p className="text-xs text-peach">{post.date}</p>
              <h2 className="mt-2 text-xl">{post.title}</h2>
              <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
