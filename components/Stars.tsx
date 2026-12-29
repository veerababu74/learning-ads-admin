export function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="text-peach" aria-label={`${rating} out of 5 stars`}>
      {"★★★★★".slice(0, full)}
      <span className="text-zinc-600">{"★★★★★".slice(full)}</span>
    </span>
  );
}
