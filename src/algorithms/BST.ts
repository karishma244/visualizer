import type { BSTNode, BSTTree, BSTValue } from '../types/bstTypes'
import type { OperationResult, VisualizationStep } from '../types/visualizationTypes'

/**
 * Binary Search Tree implementation that produces rich visualization steps
 * for every operation. The UI consumes these steps to animate the algorithm
 * without coupling to DOM concerns.
 */
export class BST implements BSTTree {
  root: BSTNode | null
  private nextId: number

  constructor(initialRoot: BSTNode | null = null) {
    this.root = initialRoot
    this.nextId = 1
  }

  // ---------- Utility helpers ----------

  private createNode(value: BSTValue): BSTNode {
    const node: BSTNode = {
      id: `node-${this.nextId++}`,
      value,
      left: null,
      right: null
    }
    return node
  }

  /**
   * Deep clone a tree so each visualization step owns its own immutable snapshot.
   */
  private cloneTree(node: BSTNode | null): BSTNode | null {
    if (!node) return null
    return {
      id: node.id,
      value: node.value,
      left: this.cloneTree(node.left),
      right: this.cloneTree(node.right)
    }
  }

  private recordStep(
    steps: VisualizationStep[],
    type: VisualizationStep['type'],
    node: BSTNode | null,
    message: string
  ) {
    steps.push({
      type,
      nodeId: node ? node.id : null,
      message,
      snapshotOfTree: this.cloneTree(this.root)
    })
  }

  // ---------- Core operations with visualization ----------

  /**
   * Insert a value into the BST and generate visualization steps.
   * Duplicates are ignored but still surfaced in the steps.
   */
  insert(value: number): OperationResult {
    const steps: VisualizationStep[] = []

    if (!this.root) {
      const newNode = this.createNode(value)
      this.root = newNode
      steps.push({
        type: 'insert',
        nodeId: newNode.id,
        message: `Inserted ${value} as root node.`,
        snapshotOfTree: this.cloneTree(this.root)
      })
      return { steps, newTree: this.root }
    }

    let current: BSTNode | null = this.root

    // Iterative insertion to easily log comparisons and path decisions.
    while (current) {
      this.recordStep(steps, 'compare', current, `Compare ${value} with ${current.value}.`)

      if (value === current.value) {
        this.recordStep(
          steps,
          'result',
          current,
          `Value ${value} already exists. Duplicate insert is ignored.`
        )
        return { steps, newTree: this.root }
      }

      if (value < current.value) {
        if (!current.left) {
          const newNode = this.createNode(value)
          current.left = newNode
          this.recordStep(
            steps,
            'insert',
            newNode,
            `Inserted ${value} to the left of ${current.value}.`
          )
          return { steps, newTree: this.root }
        }
        this.recordStep(steps, 'visit', current.left, `Go left from ${current.value}.`)
        current = current.left
      } else {
        if (!current.right) {
          const newNode = this.createNode(value)
          current.right = newNode
          this.recordStep(
            steps,
            'insert',
            newNode,
            `Inserted ${value} to the right of ${current.value}.`
          )
          return { steps, newTree: this.root }
        }
        this.recordStep(steps, 'visit', current.right, `Go right from ${current.value}.`)
        current = current.right
      }
    }

    return { steps, newTree: this.root }
  }

  /**
   * Search for a value, returning steps that highlight the path.
   */
  search(value: number): OperationResult {
    const steps: VisualizationStep[] = []
    let current = this.root

    if (!current) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: `Tree is empty. Cannot find ${value}.`,
        snapshotOfTree: this.cloneTree(this.root)
      })
      return { steps, newTree: this.root }
    }

    while (current) {
      this.recordStep(steps, 'compare', current, `Compare ${value} with ${current.value}.`)

      if (value === current.value) {
        this.recordStep(steps, 'result', current, `Found ${value} in the tree.`)
        return { steps, newTree: this.root }
      }

      if (value < current.value) {
        current = current.left
      } else {
        current = current.right
      }

      if (current) {
        this.recordStep(steps, 'visit', current, `Move to child node ${current.value}.`)
      }
    }

    steps.push({
      type: 'result',
      nodeId: null,
      message: `Value ${value} not found in the tree.`,
      snapshotOfTree: this.cloneTree(this.root)
    })

    return { steps, newTree: this.root }
  }

  /**
   * Delete a value and describe the path and structural changes.
   */
  delete(value: number): OperationResult {
    const steps: VisualizationStep[] = []

    if (!this.root) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: `Tree is empty. Cannot delete ${value}.`,
        snapshotOfTree: this.cloneTree(this.root)
      })
      return { steps, newTree: this.root }
    }

    let current: BSTNode | null = this.root

    while (current) {
      this.recordStep(steps, 'compare', current, `Compare ${value} with ${current.value}.`)

      if (value === current.value) break

      if (value < current.value) {
        current = current.left
      } else {
        current = current.right
      }

      if (current) {
        this.recordStep(steps, 'visit', current, `Move to child node ${current.value}.`)
      }
    }

    if (!current) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: `Value ${value} not found. Nothing to delete.`,
        snapshotOfTree: this.cloneTree(this.root)
      })
      return { steps, newTree: this.root }
    }

    this.root = this.deleteNode(this.root, value)

    steps.push({
      type: 'delete',
      nodeId: current.id,
      message: `Deleted ${value} from the tree.`,
      snapshotOfTree: this.cloneTree(this.root)
    })

    return { steps, newTree: this.root }
  }

  private deleteNode(node: BSTNode | null, value: number): BSTNode | null {
    if (!node) return null

    if (value < node.value) {
      node.left = this.deleteNode(node.left, value)
      return node
    }

    if (value > node.value) {
      node.right = this.deleteNode(node.right, value)
      return node
    }

    // value === node.value
    if (!node.left && !node.right) return null
    if (!node.left) return node.right
    if (!node.right) return node.left

    // Node with two children: find inorder successor (smallest in right subtree)
    let successorParent = node
    let successor = node.right

    while (successor.left) {
      successorParent = successor
      successor = successor.left
    }

    node.value = successor.value

    if (successorParent.left === successor) {
      successorParent.left = successor.right
    } else {
      successorParent.right = successor.right
    }

    return node
  }

  /**
   * Inorder traversal (Left, Root, Right).
   */
  inorderTraversal(): OperationResult {
    const steps: VisualizationStep[] = []

    const traverse = (node: BSTNode | null): void => {
      if (!node) return
      traverse(node.left)
      this.recordStep(steps, 'visit', node, `Visit node ${node.value} (inorder).`)
      traverse(node.right)
    }

    traverse(this.root)

    if (!steps.length) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: 'Tree is empty. Inorder traversal has no nodes.',
        snapshotOfTree: this.cloneTree(this.root)
      })
    }

    return { steps, newTree: this.root }
  }

  /**
   * Preorder traversal (Root, Left, Right).
   */
  preorderTraversal(): OperationResult {
    const steps: VisualizationStep[] = []

    const traverse = (node: BSTNode | null): void => {
      if (!node) return
      this.recordStep(steps, 'visit', node, `Visit node ${node.value} (preorder).`)
      traverse(node.left)
      traverse(node.right)
    }

    traverse(this.root)

    if (!steps.length) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: 'Tree is empty. Preorder traversal has no nodes.',
        snapshotOfTree: this.cloneTree(this.root)
      })
    }

    return { steps, newTree: this.root }
  }

  /**
   * Postorder traversal (Left, Right, Root).
   */
  postorderTraversal(): OperationResult {
    const steps: VisualizationStep[] = []

    const traverse = (node: BSTNode | null): void => {
      if (!node) return
      traverse(node.left)
      traverse(node.right)
      this.recordStep(steps, 'visit', node, `Visit node ${node.value} (postorder).`)
    }

    traverse(this.root)

    if (!steps.length) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: 'Tree is empty. Postorder traversal has no nodes.',
        snapshotOfTree: this.cloneTree(this.root)
      })
    }

    return { steps, newTree: this.root }
  }

  /**
   * Level-order (breadth-first) traversal.
   */
  levelOrderTraversal(): OperationResult {
    const steps: VisualizationStep[] = []

    if (!this.root) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: 'Tree is empty. Level-order traversal has no nodes.',
        snapshotOfTree: this.cloneTree(this.root)
      })
      return { steps, newTree: this.root }
    }

    const queue: BSTNode[] = [this.root]

    while (queue.length > 0) {
      const node = queue.shift() as BSTNode
      this.recordStep(steps, 'visit', node, `Visit node ${node.value} (level-order).`)

      if (node.left) queue.push(node.left)
      if (node.right) queue.push(node.right)
    }

    return { steps, newTree: this.root }
  }

  /**
   * Find minimum value in the tree (leftmost node).
   */
  findMin(): OperationResult {
    const steps: VisualizationStep[] = []

    if (!this.root) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: 'Tree is empty. No minimum value.',
        snapshotOfTree: this.cloneTree(this.root)
      })
      return { steps, newTree: this.root }
    }

    let current: BSTNode | null = this.root
    this.recordStep(steps, 'highlight', current, 'Start at root to find minimum.')

    while (current?.left) {
      current = current.left
      this.recordStep(steps, 'visit', current, `Move left to ${current.value}.`)
    }

    if (current) {
      this.recordStep(steps, 'result', current, `Minimum value is ${current.value}.`)
    }

    return { steps, newTree: this.root }
  }

  /**
   * Find maximum value in the tree (rightmost node).
   */
  findMax(): OperationResult {
    const steps: VisualizationStep[] = []

    if (!this.root) {
      steps.push({
        type: 'result',
        nodeId: null,
        message: 'Tree is empty. No maximum value.',
        snapshotOfTree: this.cloneTree(this.root)
      })
      return { steps, newTree: this.root }
    }

    let current: BSTNode | null = this.root
    this.recordStep(steps, 'highlight', current, 'Start at root to find maximum.')

    while (current?.right) {
      current = current.right
      this.recordStep(steps, 'visit', current, `Move right to ${current.value}.`)
    }

    if (current) {
      this.recordStep(steps, 'result', current, `Maximum value is ${current.value}.`)
    }

    return { steps, newTree: this.root }
  }
}

