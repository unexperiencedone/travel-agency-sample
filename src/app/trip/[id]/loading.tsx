export default function Loading() {
  return (
    <div className="wrap grid gap-6 pb-16 pt-6" role="status" aria-label="Unfolding your trip">
      <div className="skeleton h-52 md:h-72" /><div className="skeleton h-28" /><div className="skeleton h-96" />
    </div>
  );
}
