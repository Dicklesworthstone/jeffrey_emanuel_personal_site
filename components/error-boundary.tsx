"use client";

import { Component, type ReactNode } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error boundary caught error:", error, errorInfo);
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          aria-live="assertive"
          className="mx-auto flex min-h-[400px] max-w-2xl flex-col items-start justify-center px-4 py-12"
        >
          <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-100">
            Something went wrong
          </h2>
          <p className="mt-3 leading-relaxed text-slate-400">
            {/* Raw error messages are developer text; visitors get a plain
                explanation and the two recovery actions. */}
            {process.env.NODE_ENV === "development" && this.state.error?.message
              ? this.state.error.message
              : "This section hit an unexpected error. Trying again usually fixes it; reloading the page always does."}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={this.reset}
              className="btn-primary"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.reload();
              }}
              className="btn-secondary"
            >
              Reload page
            </button>
          </div>
          {process.env.NODE_ENV === "development" && this.state.error && (
            <details className="mt-8 w-full border-t border-slate-700 pt-4">
              <summary className="cursor-pointer text-sm text-slate-400">
                Error details (dev only)
              </summary>
              <pre className="mt-3 overflow-auto text-xs text-slate-500">
                {this.state.error.stack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
