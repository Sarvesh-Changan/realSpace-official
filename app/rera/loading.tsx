export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-bg">
      <div role="status" className="flex items-center justify-center">
        <span className="sr-only">Loading</span>
        <span
          aria-hidden="true"
          className="h-8 w-8 animate-spin rounded-full border-4 border-brand-red border-t-transparent motion-reduce:animate-none"
        />
      </div>
    </div>
  );
}
