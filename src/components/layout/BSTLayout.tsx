import React from 'react'
import { ControlPanel } from '../controls/ControlPanel'
import { TreeCanvas } from '../visualization/TreeCanvas'
import { AlgorithmInfoPanel } from '../visualization/AlgorithmInfoPanel'
import { VisualizationErrorBoundary } from '../visualization/VisualizationErrorBoundary'

export const BSTLayout: React.FC = () => {
  return (
    <main className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight">
            BST Visualizer
          </h1>
          <p className="text-sm text-slate-400">
            Interactive Binary Search Tree operations with step-by-step visualization.
          </p>
        </div>
      </header>

      <section className="flex flex-1 flex-col px-4 py-4 md:px-6 md:py-6">
        <div className="mx-auto flex h-full w-full max-w-6xl flex-1">
          <div className="grid h-full w-full gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,2.2fr)_minmax(0,1.6fr)]">
            {/* Left panel: controls */}
            <div className="min-h-[220px]">
              <ControlPanel />
            </div>

            {/* Center panel: visualization */}
            <div className="min-h-[260px]">
              <VisualizationErrorBoundary>
                <TreeCanvas />
              </VisualizationErrorBoundary>
            </div>

            {/* Right panel: algorithm info */}
            <div className="min-h-[220px]">
              <AlgorithmInfoPanel />
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

