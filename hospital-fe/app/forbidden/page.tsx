import Link from "next/link";
import type { Metadata } from "next";
import { GoBackButton } from "@/components/forbidden/GoBackButton";

export const metadata: Metadata = {
    title: "Access Denied | SMARTCARE HMS",
    description: "You do not have permission to access this page.",
};

export default function ForbiddenPage() {
    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 text-center">
            {/* Decorative background elements */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {/* Top-right gradient blob */}
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
                {/* Bottom-left gradient blob */}
                <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-destructive/5 blur-3xl" />
                {/* Center subtle radial */}
                <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-primary/3 to-destructive/3 blur-3xl" />
            </div>

            <div className="relative z-10 max-w-lg">
                {/* Shield icon with lock */}
                <div className="mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-destructive/10 to-destructive/5 ring-1 ring-destructive/10">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-destructive/15 to-destructive/10">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-10 w-10 text-destructive"
                        >
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            <rect x="9" y="10" width="6" height="6" rx="1" />
                            <path d="M10 10V8a2 2 0 1 1 4 0v2" />
                        </svg>
                    </div>
                </div>

                {/* Error code badge */}
                <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-destructive/20 bg-destructive/5 px-3.5 py-1 text-xs font-semibold tracking-wider text-destructive">
                    <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />
                    ERROR 403
                </div>

                {/* Heading */}
                <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Access Denied
                </h1>

                {/* Description */}
                <p className="mx-auto mb-8 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
                    You don&apos;t have the required permissions to view this page.
                    Please contact your administrator if you believe this is a mistake.
                </p>

                {/* Action buttons */}
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                    <Link
                        href="/"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                        >
                            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
                            <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        </svg>
                        Back to Home
                    </Link>

                    <GoBackButton />
                </div>

                {/* Help text */}
                <p className="mt-10 text-xs text-muted-foreground/70">
                    If you need access, please contact your system administrator or{" "}
                    <Link href="/" className="text-primary underline-offset-4 hover:underline">
                        return to the homepage
                    </Link>
                    .
                </p>
            </div>
        </main>
    );
}
