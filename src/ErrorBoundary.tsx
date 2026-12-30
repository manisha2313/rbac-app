import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import ThemeToggle from "./components/ThemeToggle";

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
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

          <section className="app-card relative z-10 w-full max-w-md p-8 text-center">
            <span className="icon-tile tone-danger mx-auto">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="eyebrow mt-6 justify-center">Unexpected error</p>
            <h1 className="page-title mt-3 text-3xl leading-tight sm:text-4xl">
              Something went wrong.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              The page could not be displayed. Reload to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn-primary mt-6"
            >
              Reload page
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
