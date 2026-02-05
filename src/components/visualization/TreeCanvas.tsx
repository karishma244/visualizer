import React, { useEffect, useMemo, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBSTStore } from '../../store/useBSTStore'
import { buildTreeLayout, type PositionedNode } from '../../utils/treeLayout'
import { AnimatedTreeNode } from './AnimatedTreeNode'

const SVG_WIDTH = 900
const LEVEL_HEIGHT = 80

export const TreeCanvas: React.FC = () => {
  // Use fine-grained selectors so components only re-render when their slice changes.
  const currentTree = useBSTStore((state) => state.currentTree)
  const animationSteps = useBSTStore((state) => state.animationSteps)
  const currentStepIndex = useBSTStore((state) => state.currentStepIndex)
  const isPlaying = useBSTStore((state) => state.isPlaying)
  const animationSpeed = useBSTStore((state) => state.animationSpeed)
  const nextStep = useBSTStore((state) => state.nextStep)

  const currentStep = animationSteps[currentStepIndex]
  const hasSteps = animationSteps.length > 0

  // Zoom & pan state
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [lastPanPoint, setLastPanPoint] = useState<{ x: number; y: number } | null>(null)
  const [hoveredNode, setHoveredNode] = useState<PositionedNode | null>(null)

  const resetView = useCallback(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }, [])

  // Basic wheel zoom
  const handleWheel = useCallback<React.WheelEventHandler<SVGSVGElement>>((event) => {
    event.preventDefault()
    const delta = -event.deltaY
    const zoomFactor = delta > 0 ? 1.1 : 0.9
    setScale((prev) => {
      const next = prev * zoomFactor
      return Math.min(Math.max(next, 0.5), 2.5)
    })
  }, [])

  const handleMouseDown = useCallback<React.MouseEventHandler<SVGSVGElement>>((event) => {
    setIsPanning(true)
    setLastPanPoint({ x: event.clientX, y: event.clientY })
  }, [])

  const handleMouseMove = useCallback<React.MouseEventHandler<SVGSVGElement>>(
    (event) => {
      if (!isPanning || !lastPanPoint) return
      const dx = event.clientX - lastPanPoint.x
      const dy = event.clientY - lastPanPoint.y
      setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }))
      setLastPanPoint({ x: event.clientX, y: event.clientY })
    },
    [isPanning, lastPanPoint]
  )

  const handleMouseUp = useCallback<React.MouseEventHandler<SVGSVGElement>>(() => {
    setIsPanning(false)
    setLastPanPoint(null)
  }, [])

  // Animation runner: advance steps automatically when playing.
  useEffect(() => {
    if (!isPlaying) return
    if (!hasSteps) return

    const id = window.setTimeout(() => {
      nextStep()
    }, animationSpeed)

    return () => {
      window.clearTimeout(id)
    }
  }, [isPlaying, currentStepIndex, hasSteps, animationSpeed, nextStep])

  const treeToRender = currentTree
  const { nodes, links } = useMemo(
    () => buildTreeLayout(treeToRender, SVG_WIDTH, LEVEL_HEIGHT),
    [treeToRender]
  )

  if (!treeToRender || nodes.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 text-center shadow-sm ring-1 ring-slate-800">
        <p className="text-sm text-slate-300">
          Insert a few values to build the Binary Search Tree. Steps for each operation
          will be visualized here.
        </p>
      </div>
    )
  }

  const activeNodeId = currentStep?.nodeId ?? null

  const nodeById = new Map<string, PositionedNode>()
  nodes.forEach((n) => nodeById.set(n.id, n))

  // Edge highlighting: highlight the edge into the active node when possible.
  const highlightedLinkIds = new Set<string>()
  if (activeNodeId) {
    links.forEach((link) => {
      if (link.toId === activeNodeId) {
        highlightedLinkIds.add(`${link.fromId}-${link.toId}`)
      }
    })
  }

  return (
    <div className="relative flex h-full items-center justify-center rounded-lg bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 shadow-sm ring-1 ring-slate-800">
      <button
        type="button"
        onClick={resetView}
        className="absolute right-4 top-4 rounded-md border border-slate-700 bg-slate-900/80 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
      >
        Reset view
      </button>

      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_WIDTH * 0.6}`}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        preserveAspectRatio="xMidYMid meet"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <defs>
          <linearGradient id="nodeGradientDefault" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="100%" stopColor="#1f2937" />
          </linearGradient>
          <linearGradient id="nodeGradientVisit" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
          <linearGradient id="nodeGradientCompare" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id="nodeGradientInsert" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
          <linearGradient id="nodeGradientDelete" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#f97373" />
            <stop offset="100%" stopColor="#fb7185" />
          </linearGradient>
          <linearGradient id="nodeGradientHighlight" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient id="nodeGradientResult" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#fdba74" />
          </linearGradient>
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#020617" floodOpacity="0.9" />
          </filter>
        </defs>

        <motion.g
          initial={false}
          animate={{ scale, x: offset.x, y: offset.y }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        >
          {/* Edges */}
          <AnimatePresence>
            {links.map((link) => {
              const from = nodeById.get(link.fromId)!
              const to = nodeById.get(link.toId)!
              const linkKey = `${link.fromId}-${link.toId}`
              const isHighlighted = highlightedLinkIds.has(linkKey)

              return (
                <motion.line
                  key={linkKey}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  strokeWidth={isHighlighted ? 3.5 : 2.4}
                  stroke={isHighlighted ? '#38bdf8' : '#64748b'}
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    stroke: isHighlighted ? '#38bdf8' : '#64748b',
                    strokeWidth: isHighlighted ? 3.5 : 2.4
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                />
              )
            })}
          </AnimatePresence>

          {/* Nodes */}
          <AnimatePresence>
            {nodes.map((node) => {
              const isActive = activeNodeId === node.id
              return (
                <AnimatedTreeNode
                  key={node.id}
                  node={node}
                  stepType={currentStep?.type}
                  isActive={isActive}
                  onHover={setHoveredNode}
                />
              )
            })}
          </AnimatePresence>
        </motion.g>
      </svg>

      {/* Hover tooltip */}
      {hoveredNode && (
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-md bg-slate-900/90 px-3 py-2 text-xs text-slate-100 shadow-lg ring-1 ring-slate-700">
          <div className="font-semibold text-slate-100">Node {hoveredNode.value}</div>
          <div className="mt-1 space-y-0.5 text-[11px] text-slate-300">
            <div>
              <span className="font-medium text-slate-200">Depth:</span> {hoveredNode.depth}
            </div>
            <div>
              <span className="font-medium text-slate-200">Subtree size:</span>{' '}
              {hoveredNode.subtreeSize}
            </div>
            <div>
              <span className="font-medium text-slate-200">Parent:</span>{' '}
              {hoveredNode.parentId ?? 'root'}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

