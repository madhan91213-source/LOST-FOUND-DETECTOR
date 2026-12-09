import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (typeof this.props.onError === 'function') {
      this.props.onError(error);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4 py-12"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E5EAF0] bg-white p-8 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-[#14243A]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">
              An unexpected interface error occurred. Your session and saved reports remain safe.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0E9F6E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B875D]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Return to Homepage
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
