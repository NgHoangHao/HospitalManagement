
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md">
        <p className="mb-2 text-sm font-medium text-muted-foreground">
          404
        </p>

        <h1 className="mb-3 text-3xl font-bold">
          Page not found
        </h1>

        <p className="mb-6 text-muted-foreground">
          The page you are looking for does not exist or may have
          been moved.
        </p>

        <Link
          href="/"
          className="inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
