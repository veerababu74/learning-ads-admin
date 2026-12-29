export default function AboutPage() {
  return (
    <div className="container-site max-w-3xl py-12">
      <h1 className="font-display text-4xl">About us</h1>
      <p className="mt-4 leading-7 text-muted">
        Chocolate is a small storefront for daily treats, gift boxes, and celebration
        cakes. This frontend currently uses dummy catalog data so the shopping flow
        can be designed before the backend is connected.
      </p>
      <p className="mt-4 leading-7 text-muted">
        Monday to Friday, 8:00 AM to 9:00 PM. Shipping, privacy, and contact details
        will come from the backend in the next phase.
      </p>
    </div>
  );
}
