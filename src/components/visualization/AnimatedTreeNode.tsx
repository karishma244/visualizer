import React from 'react'
import { motion } from 'framer-motion'
import type { PositionedNode } from '../../utils/treeLayout'
import type { VisualizationStepType } from '../../types/visualizationTypes'

interface AnimatedTreeNodeProps {
  node: PositionedNode
  stepType?: VisualizationStepType
  isActive: boolean
  onHover: (node: PositionedNode | null) => void
}

const getNodeColors = (stepType: VisualizationStepType | undefined, isActive: boolean) => {
  if (!stepType || !isActive) {
    return {
      fill: 'url(#nodeGradientDefault)',
      stroke: '#64748b'
    }
  }

  switch (stepType) {
    case 'visit':
      return { fill: 'url(#nodeGradientVisit)', stroke: '#facc15' }
    case 'compare':
      return { fill: 'url(#nodeGradientCompare)', stroke: '#0ea5e9' }
    case 'insert':
      return { fill: 'url(#nodeGradientInsert)', stroke: '#22c55e' }
    case 'delete':
      return { fill: 'url(#nodeGradientDelete)', stroke: '#f97373' }
    case 'highlight':
      return { fill: 'url(#nodeGradientHighlight)', stroke: '#a855f7' }
    case 'result':
      return { fill: 'url(#nodeGradientResult)', stroke: '#fb923c' }
    default:
      return {
        fill: 'url(#nodeGradientDefault)',
        stroke: '#64748b'
      }
  }
}

const AnimatedTreeNodeBase: React.FC<AnimatedTreeNodeProps> = ({
  node,
  stepType,
  isActive,
  onHover
}) => {
  const { fill, stroke } = getNodeColors(stepType, isActive)

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.85, x: node.x, y: node.y }}
      animate={{
        opacity: 1,
        x: node.x,
        y: node.y,
        scale: isActive ? 1.1 : 1
      }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 20
      }}
      onMouseEnter={() => onHover(node)}
      onMouseLeave={() => onHover(null)}
    >
      <circle
        r={20}
        fill={fill}
        stroke={stroke}
        strokeWidth={2.4}
        filter="url(#shadow)"
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        className="select-none text-sm font-semibold tracking-tight fill-slate-50"
      >
        {node.value}
      </text>
    </motion.g>
  )
}

export const AnimatedTreeNode = React.memo(AnimatedTreeNodeBase)


