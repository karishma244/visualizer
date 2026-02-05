import React, { useMemo, useState } from 'react'
import { useBSTStore } from '../../store/useBSTStore'
import type { OperationType, VisualizationStepType } from '../../types/visualizationTypes'
import { buildTreeLayout } from '../../utils/treeLayout'

const PSEUDOCODE: Record<OperationType, string[]> = {
  insert: [
    'function insert(node, value):',
    '  if node is null:',
    '    return new Node(value)',
    '  if value < node.value:',
    '    node.left = insert(node.left, value)',
    '  else if value > node.value:',
    '    node.right = insert(node.right, value)',
    '  return node'
  ],
  delete: [
    'function delete(node, value):',
    '  if node is null: return null',
    '  if value < node.value:',
    '    node.left = delete(node.left, value)',
    '  else if value > node.value:',
    '    node.right = delete(node.right, value)',
    '  else:',
    '    if node has 0 or 1 child: return the non-null child',
    '    else:',
    '      succ = min(node.right)',
    '      node.value = succ.value',
    '      node.right = delete(node.right, succ.value)',
    '  return node'
  ],
  search: [
    'function search(node, value):',
    '  if node is null: return NOT FOUND',
    '  if value == node.value: return FOUND',
    '  if value < node.value:',
    '    return search(node.left, value)',
    '  else:',
    '    return search(node.right, value)'
  ],
  inorder: [
    'function inorder(node):',
    '  if node is null: return',
    '  inorder(node.left)',
    '  visit(node)',
    '  inorder(node.right)'
  ],
  preorder: [
    'function preorder(node):',
    '  if node is null: return',
    '  visit(node)',
    '  preorder(node.left)',
    '  preorder(node.right)'
  ],
  postorder: [
    'function postorder(node):',
    '  if node is null: return',
    '  postorder(node.left)',
    '  postorder(node.right)',
    '  visit(node)'
  ],
  levelOrder: [
    'function levelOrder(root):',
    '  if root is null: return',
    '  create queue',
    '  enqueue root',
    '  while queue not empty:',
    '    node = dequeue',
    '    visit(node)',
    '    enqueue node.left if not null',
    '    enqueue node.right if not null'
  ],
  findMin: [
    'function findMin(node):',
    '  if node is null: return null',
    '  while node.left is not null:',
    '    node = node.left',
    '  return node'
  ],
  findMax: [
    'function findMax(node):',
    '  if node is null: return null',
    '  while node.right is not null:',
    '    node = node.right',
    '  return node'
  ]
}

const COMPLEXITY: Record<
  OperationType,
  {
    time: string
    space: string
  }
> = {
  insert: { time: 'O(h) average, O(n) worst', space: 'O(1)' },
  delete: { time: 'O(h) average, O(n) worst', space: 'O(1)' },
  search: { time: 'O(h) average, O(n) worst', space: 'O(1)' },
  inorder: { time: 'O(n)', space: 'O(h) recursion' },
  preorder: { time: 'O(n)', space: 'O(h) recursion' },
  postorder: { time: 'O(n)', space: 'O(h) recursion' },
  levelOrder: { time: 'O(n)', space: 'O(n) queue' },
  findMin: { time: 'O(h)', space: 'O(1)' },
  findMax: { time: 'O(h)', space: 'O(1)' }
}

const getHighlightedLineIndex = (
  operation: OperationType | null,
  stepType: VisualizationStepType | undefined
): number | null => {
  if (!operation || !stepType) return null

  switch (operation) {
    case 'insert':
      if (stepType === 'compare') return 3
      if (stepType === 'insert') return 2
      if (stepType === 'result') return 7
      return null
    case 'delete':
      if (stepType === 'compare') return 2
      if (stepType === 'delete') return 6
      return null
    case 'search':
      if (stepType === 'compare') return 2
      if (stepType === 'result') return 3
      return null
    case 'inorder':
    case 'preorder':
    case 'postorder':
    case 'levelOrder':
    case 'findMin':
    case 'findMax':
    default:
      return null
  }
}

export const AlgorithmInfoPanel: React.FC = () => {
  const currentOperation = useBSTStore((state) => state.currentOperation)
  const animationSteps = useBSTStore((state) => state.animationSteps)
  const currentStepIndex = useBSTStore((state) => state.currentStepIndex)
  const currentTree = useBSTStore((state) => state.currentTree)
  const lastTraversalValues = useBSTStore((state) => state.lastTraversalValues)
  const operationCount = useBSTStore((state) => state.operationCount)
  const learningMode = useBSTStore((state) => state.learningMode)

  const [activeTab, setActiveTab] = useState<'algorithm' | 'traversal' | 'stats'>(
    'algorithm'
  )

  const currentStep = animationSteps[currentStepIndex]
  const lines = currentOperation ? PSEUDOCODE[currentOperation] : []
  const highlightIndex = getHighlightedLineIndex(currentOperation, currentStep?.type)
  const complexity = currentOperation ? COMPLEXITY[currentOperation] : null

  const derivedStats = useMemo(() => {
    if (!currentTree) {
      return { height: 0, nodeCount: 0, balanceFactor: 0 }
    }
    const { height, nodeCount } = buildTreeLayout(currentTree, 800, 70)

    const leftHeight = currentTree.left
      ? buildTreeLayout(currentTree.left, 800, 70).height
      : 0
    const rightHeight = currentTree.right
      ? buildTreeLayout(currentTree.right, 800, 70).height
      : 0

    const balanceFactor = leftHeight - rightHeight

    return { height, nodeCount, balanceFactor }
  }, [currentTree])

  return (
    <div className="flex h-full flex-col gap-3 rounded-lg bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
      <h2 className="text-lg font-semibold text-slate-50">Explorer</h2>

      {/* Tabs */}
      <div className="flex items-center gap-2 rounded-md bg-slate-900/80 p-1 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('algorithm')}
          className={`flex-1 rounded-md px-2 py-1 font-medium ${
            activeTab === 'algorithm'
              ? 'bg-slate-800 text-slate-50'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          Algorithm Info
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('traversal')}
          className={`flex-1 rounded-md px-2 py-1 font-medium ${
            activeTab === 'traversal'
              ? 'bg-slate-800 text-slate-50'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          Traversal Output
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`flex-1 rounded-md px-2 py-1 font-medium ${
            activeTab === 'stats'
              ? 'bg-slate-800 text-slate-50'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          Statistics
        </button>
      </div>

      {activeTab === 'algorithm' && (
        <>
          <div className="rounded-md bg-slate-900/80 p-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Current step
            </p>
            <p className="mt-1 text-sm text-slate-200">
              {currentStep?.message ?? 'Run an operation to see step-by-step explanation.'}
            </p>
            {learningMode && (
              <p className="mt-2 text-[11px] text-slate-400">
                Learning mode is ON – follow the highlighted nodes and pseudocode lines to
                understand how the algorithm progresses.
              </p>
            )}
          </div>

          <div className="flex-1 rounded-md bg-slate-900/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Pseudocode{' '}
              {currentOperation && <span className="ml-1">({currentOperation})</span>}
            </p>
            <pre className="mt-2 max-h-64 overflow-auto rounded-md bg-slate-950/80 p-2 text-xs leading-relaxed text-slate-300">
              {lines.length === 0 ? (
                <span className="text-slate-500">
                  No algorithm selected. Run an operation to view its pseudocode.
                </span>
              ) : (
                lines.map((line, index) => (
                  <div
                    key={index}
                    className={
                      highlightIndex === index
                        ? 'rounded bg-primary-500/20 px-1 text-primary-100'
                        : 'px-1'
                    }
                  >
                    {line}
                  </div>
                ))
              )}
            </pre>
          </div>

          <div className="rounded-md bg-slate-900/80 p-3 text-xs text-slate-300">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Complexity
            </p>
            {complexity ? (
              <div className="mt-1 space-y-1">
                <div>
                  <span className="font-semibold text-slate-200">Time:</span>{' '}
                  <span>{complexity.time}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-200">Space:</span>{' '}
                  <span>{complexity.space}</span>
                </div>
              </div>
            ) : (
              <p className="mt-1 text-slate-500">
                Run an operation to see its time and space complexity.
              </p>
            )}
          </div>
        </>
      )}

      {activeTab === 'traversal' && (
        <div className="flex flex-1 flex-col gap-3 rounded-md bg-slate-900/80 p-3 text-xs text-slate-300">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Traversal output
            </p>
            <p className="mt-1 text-sm text-slate-200">
              {lastTraversalValues.length === 0
                ? 'Run a traversal (inorder, preorder, postorder, level-order) to see the node sequence here.'
                : lastTraversalValues.join('  →  ')}
            </p>
          </div>
          <div className="mt-1 rounded-md bg-slate-950/80 p-2 text-[11px] text-slate-400">
            Tip: Compare different traversals on the same tree to see how visit order
            changes.
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="flex flex-1 flex-col gap-3 rounded-md bg-slate-900/80 p-3 text-xs text-slate-300">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Tree statistics
            </p>
            <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="font-semibold text-slate-200">Height:</span>{' '}
                <span>{derivedStats.height}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-200">Nodes:</span>{' '}
                <span>{derivedStats.nodeCount}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-200">Balance factor:</span>{' '}
                <span>{derivedStats.balanceFactor}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-200">Operations run:</span>{' '}
                <span>{operationCount}</span>
              </div>
            </div>
          </div>
          <div className="rounded-md bg-slate-950/80 p-2 text-[11px] text-slate-400">
            The balance factor is (height of left subtree) − (height of right subtree).
            Values close to 0 indicate a more balanced tree.
          </div>
        </div>
      )}
    </div>
  )
}


