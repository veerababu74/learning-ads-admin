import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-site py-20 text-center">
      <h1 className="font-display text-4xl">Page not found</h1>
      <Link href="/" className="btn-peach mt-6 inline-block px-5 py-2">
        Back to chocolate
      </Link>
    </div>
  );
}
