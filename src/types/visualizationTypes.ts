import type { BSTNode } from './bstTypes'

export type VisualizationStepType =
  | 'visit'
  | 'compare'
  | 'insert'
  | 'delete'
  | 'highlight'
  | 'result'

export type OperationType =
  | 'insert'
  | 'delete'
  | 'search'
  | 'inorder'
  | 'preorder'
  | 'postorder'
  | 'levelOrder'
  | 'findMin'
  | 'findMax'

export interface VisualizationStep {
  type: VisualizationStepType
  nodeId: string | null
  message: string
  snapshotOfTree: BSTNode | null
  // Optional extra context for advanced visualization
  relatedNodeId?: string | null
}

export interface OperationResult {
  steps: VisualizationStep[]
  newTree: BSTNode | null
}


