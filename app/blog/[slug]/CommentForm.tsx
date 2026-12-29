"use client";

import { FormEvent, useState } from "react";

export function CommentForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  if (sent) {
    return <p className="mt-3 text-sm text-peach">Thanks. Dummy comments stay on this page until the backend is added.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-3">
      <input required name="name" placeholder="Name" className="w-full rounded-full border border-line bg-transparent px-4 py-2" />
      <input required name="email" type="email" placeholder="Email" className="w-full rounded-full border border-line bg-transparent px-4 py-2" />
      <textarea required name="message" placeholder="Message" className="h-24 w-full rounded-2xl border border-line bg-transparent px-4 py-2" />
      <button type="submit" className="btn-peach w-full py-2">
        Post Comment
      </button>
    </form>
  );
}
