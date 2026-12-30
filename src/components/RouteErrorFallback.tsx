import { isRouteErrorResponse, useRouteError } from "react-router";
import { AlertCircle } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export function RouteErrorFallback() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "The page could not be displayed.";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-5 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full opacity-20 blur-3xl"
        style={{ background: "var(--t-primary)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full opacity-20 blur-3xl"
        style={{ background: "var(--t-accent)" }}
      />

      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <section className="app-card animate-rise relative z-10 w-full max-w-md p-8 text-center">
        <span className="icon-tile tone-danger mx-auto">
          <AlertCircle aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6 justify-center">Something went wrong</p>
        <h1 className="page-title mt-3 text-3xl leading-tight sm:text-4xl">
          We hit an unexpected snag.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{message}</p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Reload page
          </button>
          <a href="/" className="btn btn-secondary">
            Return home
          </a>
        </div>
      </section>
    </main>
  );
}

export default RouteErrorFallback;
