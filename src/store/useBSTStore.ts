import { create } from 'zustand'
import { BST } from '../algorithms/BST'
import type { BSTNode } from '../types/bstTypes'
import type { OperationType, VisualizationStep } from '../types/visualizationTypes'

export interface BSTStoreState {
  // Core tree state
  engine: BST
  currentTree: BSTNode | null

  // Visualization / animation state
  currentOperation: OperationType | null
  animationSteps: VisualizationStep[]
  currentStepIndex: number
  isPlaying: boolean
  animationSpeed: number // milliseconds per step
  learningMode: boolean

  // Analytics / statistics
  operationCount: number
  comparisonCount: number
  lastTraversalValues: number[]

  // Actions
  insertValue: (value: number) => void
  deleteValue: (value: number) => void
  searchValue: (value: number) => void
  resetTree: () => void
  nextStep: () => void
  previousStep: () => void
  playAnimation: () => void
  pauseAnimation: () => void
  setAnimationSpeed: (speed: number) => void
  toggleLearningMode: () => void

  // Extended operations
  runInorder: () => void
  runPreorder: () => void
  runPostorder: () => void
  runLevelOrder: () => void
  runFindMin: () => void
  runFindMax: () => void
}

export const useBSTStore = create<BSTStoreState>((set, get) => {
  const engine = new BST()

  return {
    engine,
    currentTree: engine.root,
    currentOperation: null,
    animationSteps: [],
    currentStepIndex: 0,
    isPlaying: false,
    animationSpeed: 600,
    learningMode: true,
    operationCount: 0,
    comparisonCount: 0,
    lastTraversalValues: [],

    insertValue: (value: number) => {
      const bst = get().engine
      const { steps, newTree } = bst.insert(value)
      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'insert',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        operationCount: state.operationCount + 1
      }))
    },

    deleteValue: (value: number) => {
      const bst = get().engine
      const { steps, newTree } = bst.delete(value)
      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'delete',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        operationCount: state.operationCount + 1
      }))
    },

    searchValue: (value: number) => {
      const bst = get().engine
      const { steps, newTree } = bst.search(value)
      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'search',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        operationCount: state.operationCount + 1
      }))
    },

    resetTree: () => {
      const freshEngine = new BST()
      set({
        engine: freshEngine,
        currentTree: freshEngine.root,
        currentOperation: null,
        animationSteps: [],
        currentStepIndex: 0,
        isPlaying: false,
        comparisonCount: 0,
        lastTraversalValues: []
      })
    },

    nextStep: () =>
      set((state) => {
        if (state.currentStepIndex >= state.animationSteps.length - 1) {
          return { ...state, isPlaying: false }
        }
        const nextIndex = state.currentStepIndex + 1
        const snapshot = state.animationSteps[nextIndex]?.snapshotOfTree ?? state.currentTree
        return {
          ...state,
          currentStepIndex: nextIndex,
          currentTree: snapshot
        }
      }),

    previousStep: () =>
      set((state) => {
        if (state.currentStepIndex <= 0) return state
        const prevIndex = state.currentStepIndex - 1
        const snapshot = state.animationSteps[prevIndex]?.snapshotOfTree ?? state.currentTree
        return {
          ...state,
          currentStepIndex: prevIndex,
          currentTree: snapshot
        }
      }),

    playAnimation: () =>
      set((state) => ({
        ...state,
        isPlaying: state.animationSteps.length > 0
      })),

    pauseAnimation: () =>
      set((state) => ({
        ...state,
        isPlaying: false
      })),

    setAnimationSpeed: (speed: number) =>
      set((state) => ({
        ...state,
        animationSpeed: speed
      })),

    toggleLearningMode: () =>
      set((state) => ({
        ...state,
        learningMode: !state.learningMode
      })),

    runInorder: () => {
      const bst = get().engine
      const { steps, newTree } = bst.inorderTraversal()
      const values = steps
        .filter((s) => s.type === 'visit' && s.nodeId)
        .map((s) => {
          // nodeId is only used for highlighting; derive values from messages where possible
          const match = s.message.match(/node (\d+)/)
          return match ? Number.parseInt(match[1]!, 10) : NaN
        })
        .filter((v) => !Number.isNaN(v))

      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'inorder',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        lastTraversalValues: values,
        operationCount: state.operationCount + 1
      }))
    },

    runPreorder: () => {
      const bst = get().engine
      const { steps, newTree } = bst.preorderTraversal()
      const values = steps
        .filter((s) => s.type === 'visit' && s.nodeId)
        .map((s) => {
          const match = s.message.match(/node (\d+)/)
          return match ? Number.parseInt(match[1]!, 10) : NaN
        })
        .filter((v) => !Number.isNaN(v))

      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'preorder',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        lastTraversalValues: values,
        operationCount: state.operationCount + 1
      }))
    },

    runPostorder: () => {
      const bst = get().engine
      const { steps, newTree } = bst.postorderTraversal()
      const values = steps
        .filter((s) => s.type === 'visit' && s.nodeId)
        .map((s) => {
          const match = s.message.match(/node (\d+)/)
          return match ? Number.parseInt(match[1]!, 10) : NaN
        })
        .filter((v) => !Number.isNaN(v))

      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'postorder',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        lastTraversalValues: values,
        operationCount: state.operationCount + 1
      }))
    },

    runLevelOrder: () => {
      const bst = get().engine
      const { steps, newTree } = bst.levelOrderTraversal()
      const values = steps
        .filter((s) => s.type === 'visit' && s.nodeId)
        .map((s) => {
          const match = s.message.match(/node (\d+)/)
          return match ? Number.parseInt(match[1]!, 10) : NaN
        })
        .filter((v) => !Number.isNaN(v))

      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'levelOrder',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        lastTraversalValues: values,
        operationCount: state.operationCount + 1
      }))
    },

    runFindMin: () => {
      const bst = get().engine
      const { steps, newTree } = bst.findMin()
      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'findMin',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        operationCount: state.operationCount + 1
      }))
    },

    runFindMax: () => {
      const bst = get().engine
      const { steps, newTree } = bst.findMax()
      set((state) => ({
        engine: bst,
        currentTree: steps[0]?.snapshotOfTree ?? newTree ?? state.currentTree,
        currentOperation: 'findMax',
        animationSteps: steps,
        currentStepIndex: 0,
        isPlaying: steps.length > 0,
        operationCount: state.operationCount + 1
      }))
    }
  }
})

