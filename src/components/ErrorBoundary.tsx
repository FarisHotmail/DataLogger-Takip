import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Uygulama Hatası:', error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-300 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h1 className="text-lg font-semibold text-rose-800 dark:text-rose-400">
              Bağlantı veya Yetki Hatası
            </h1>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              İşlem sırasında bir hata oluştu. Lütfen sayfayı yenileyin veya oturumunuzu kontrol edin.
            </p>
            <pre className="text-xs font-mono-tabular bg-slate-300/70 dark:bg-slate-950 border border-slate-400/80 dark:border-slate-800 rounded-lg p-3 overflow-x-auto text-slate-800 dark:text-slate-300">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 text-slate-100 dark:bg-slate-700 dark:text-slate-100 hover:bg-slate-900 dark:hover:bg-slate-600 transition-colors"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
