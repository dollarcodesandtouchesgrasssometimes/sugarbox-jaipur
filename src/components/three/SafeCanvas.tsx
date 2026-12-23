import { Component, type ReactNode } from 'react'

/** If 3D fails for any reason, the flat version underneath simply stays. */
export class SafeCanvas extends Component<{ children: ReactNode; fallback?: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children }
}
