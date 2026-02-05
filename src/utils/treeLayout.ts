import type { BSTNode } from '../types/bstTypes'

export interface PositionedNode {
  id: string
  value: number
  depth: number
  subtreeSize: number
  x: number
  y: number
  parentId: string | null
}

export interface PositionedLink {
  fromId: string
  toId: string
}

export interface LayoutResult {
  nodes: PositionedNode[]
  links: PositionedLink[]
  height: number
  nodeCount: number
}

/**
 * Simple recursive layout for a BST that spaces nodes horizontally based on
 * subtree size and vertically by depth. This avoids overlapping nodes and
 * adapts automatically as the tree grows.
 */
export const buildTreeLayout = (
  root: BSTNode | null,
  width: number,
  levelHeight: number
): LayoutResult => {
  if (!root) {
    return { nodes: [], links: [], height: 0, nodeCount: 0 }
  }

  const nodes: PositionedNode[] = []
  const links: PositionedLink[] = []

  const measureSubtree = (node: BSTNode | null): number => {
    if (!node) return 0
    return 1 + measureSubtree(node.left) + measureSubtree(node.right)
  }

  const totalSize = measureSubtree(root)

  const assignPositions = (
    node: BSTNode | null,
    depth: number,
    xMin: number,
    xMax: number,
    parentId: string | null
  ): number => {
    if (!node) return 0

    const subtreeSize = measureSubtree(node)
    const x = (xMin + xMax) / 2
    const y = (depth + 1) * levelHeight

    nodes.push({
      id: node.id,
      value: node.value,
      depth,
      subtreeSize,
      x,
      y,
      parentId
    })

    if (parentId) {
      links.push({ fromId: parentId, toId: node.id })
    }

    const leftSize = measureSubtree(node.left)
    const rightSize = measureSubtree(node.right)
    const totalChildren = Math.max(leftSize + rightSize, 1)

    const leftWidth = (leftSize / totalChildren) * (xMax - xMin)
    const mid = xMin + leftWidth

    assignPositions(node.left, depth + 1, xMin, leftWidth > 0 ? mid : xMin, node.id)
    assignPositions(node.right, depth + 1, mid, xMax, node.id)

    return subtreeSize
  }

  assignPositions(root, 0, 40, width - 40, null)

  const height = Math.max(...nodes.map((n) => n.depth), 0) + 1

  return {
    nodes,
    links,
    height,
    nodeCount: totalSize
  }
}


