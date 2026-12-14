import { Component, type ErrorInfo, type ReactNode } from 'react'

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err: Error, info: ErrorInfo) { console.error('MeterCare BD error:', err, info.componentStack) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="mx-auto mt-20 max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-red-700">Something went wrong / কিছু ভুল হয়েছে</h1>
        <p className="mt-2 text-sm text-slate-600">Reload the page to try again. Nothing was sent to DESCO. / পাতাটি রিলোড করুন। ডেসকোতে কিছু পাঠানো হয়নি।</p>
        <button className="btn-primary mt-4" onClick={() => window.location.reload()}>Reload / রিলোড</button>
      </div>
    )
  }
}
