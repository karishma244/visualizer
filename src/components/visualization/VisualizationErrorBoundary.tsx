import React from 'react'

interface VisualizationErrorBoundaryState {
  hasError: boolean
}

export class VisualizationErrorBoundary extends React.Component<
  React.PropsWithChildren,
  VisualizationErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): VisualizationErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: unknown, errorInfo: unknown) {
    // In a real app we might log this to a monitoring service
    console.error('Visualization error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full items-center justify-center rounded-lg bg-rose-950/40 p-4 text-center text-sm text-rose-200 ring-1 ring-rose-800/60">
          Something went wrong while rendering the tree visualization. Try resetting the
          tree or reloading the page.
        </div>
      )
    }

    return this.props.children
  }
}


