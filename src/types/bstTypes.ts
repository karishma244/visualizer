export type BSTValue = number

/**
 * Core BST node representation used by the algorithm engine and visualizer.
 * `id` is a stable unique identifier used to track nodes across animation steps.
 */
export interface BSTNode {
  id: string
  value: BSTValue
  left: BSTNode | null
  right: BSTNode | null
}

export interface BSTTree {
  root: BSTNode | null
}

