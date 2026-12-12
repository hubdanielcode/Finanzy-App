"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Erro inesperado na aplicação:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 px-6 text-center text-slate-100">
          <h1 className="text-2xl font-bold text-white mb-2">
            Algo deu errado
          </h1>
          <p className="text-sm text-slate-300 mb-6">
            Ocorreu um erro inesperado ao renderizar a página.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 hover:from-indigo-400 hover:to-violet-500 transition cursor-pointer"
          >
            Recarregar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export { ErrorBoundary };
