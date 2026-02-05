import React, { useState } from "react";
import type { FormEvent } from "react";
import { useBSTStore } from "../../store/useBSTStore";

export const ControlPanel: React.FC = () => {
  const [input, setInput] = useState("");

  // Use fine-grained Zustand selectors to avoid unnecessary renders
  // and prevent accidental feedback loops.
  const insertValue = useBSTStore((state) => state.insertValue);
  const deleteValue = useBSTStore((state) => state.deleteValue);
  const searchValue = useBSTStore((state) => state.searchValue);
  const resetTree = useBSTStore((state) => state.resetTree);
  const nextStep = useBSTStore((state) => state.nextStep);
  const previousStep = useBSTStore((state) => state.previousStep);
  const playAnimation = useBSTStore((state) => state.playAnimation);
  const pauseAnimation = useBSTStore((state) => state.pauseAnimation);
  const isPlaying = useBSTStore((state) => state.isPlaying);
  const animationSpeed = useBSTStore((state) => state.animationSpeed);
  const setAnimationSpeed = useBSTStore((state) => state.setAnimationSpeed);
  const animationSteps = useBSTStore((state) => state.animationSteps);
  const currentStepIndex = useBSTStore((state) => state.currentStepIndex);
  const runInorder = useBSTStore((state) => state.runInorder);
  const runPreorder = useBSTStore((state) => state.runPreorder);
  const runPostorder = useBSTStore((state) => state.runPostorder);
  const runLevelOrder = useBSTStore((state) => state.runLevelOrder);
  const runFindMin = useBSTStore((state) => state.runFindMin);
  const runFindMax = useBSTStore((state) => state.runFindMax);
  const learningMode = useBSTStore((state) => state.learningMode);
  const toggleLearningMode = useBSTStore((state) => state.toggleLearningMode);

  const parsedValue = Number.parseInt(input, 10);
  const isValidNumber = !Number.isNaN(parsedValue);

  const handleAction = (action: "insert" | "delete" | "search") => {
    if (!isValidNumber) return;
    if (action === "insert") insertValue(parsedValue);
    if (action === "delete") deleteValue(parsedValue);
    if (action === "search") searchValue(parsedValue);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    handleAction("insert");
  };

  const hasSteps = animationSteps.length > 0;
  const atFirstStep = currentStepIndex <= 0;
  const atLastStep = currentStepIndex >= animationSteps.length - 1;

  return (
    <div className="flex h-full flex-col gap-4 rounded-lg bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
      <h2 className="text-lg font-semibold text-slate-50">Controls</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="text-sm font-medium text-slate-300">
          Value
          <input
            type="number"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Enter integer value"
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={!isValidNumber}
            className="flex-1 rounded-md bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Insert
          </button>
          <button
            type="button"
            onClick={() => handleAction("delete")}
            disabled={!isValidNumber}
            className="flex-1 rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => handleAction("search")}
            disabled={!isValidNumber}
            className="flex-1 rounded-md bg-slate-700 px-3 py-2 text-sm font-medium text-slate-100 hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Search
          </button>
        </div>
      </form>

      {/* Traversal operations */}
      <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-slate-900/80 p-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Traversals
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runInorder()}
            className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Inorder
          </button>
          <button
            type="button"
            onClick={() => runPreorder()}
            className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Preorder
          </button>
          <button
            type="button"
            onClick={() => runPostorder()}
            className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Postorder
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runLevelOrder()}
            className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Level order
          </button>
          <button
            type="button"
            onClick={() => runFindMin()}
            className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Find min
          </button>
          <button
            type="button"
            onClick={() => runFindMax()}
            className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Find max
          </button>
        </div>
      </div>

      {/* Playback controls */}
      <div className="mt-2 flex flex-col gap-3 rounded-md border border-slate-800 bg-slate-900/80 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Animation
          </span>
          <span className="text-[11px] text-slate-500">
            Step {hasSteps ? currentStepIndex + 1 : 0} / {animationSteps.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => previousStep()}
            disabled={!hasSteps || atFirstStep}
            className="rounded-md border border-slate-700 px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ◀ Prev
          </button>
          <button
            type="button"
            onClick={() => (isPlaying ? pauseAnimation() : playAnimation())}
            disabled={!hasSteps}
            className="flex-1 rounded-md bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => nextStep()}
            disabled={!hasSteps || atLastStep}
            className="rounded-md border border-slate-700 px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next ▶
          </button>
        </div>

        <div className="mt-1">
          <label className="flex items-center justify-between text-[11px] font-medium text-slate-400">
            Speed
            <span className="ml-2 text-[11px] text-slate-500">
              {(animationSpeed / 1000).toFixed(1)}s/step
            </span>
          </label>
          <input
            type="range"
            min={150}
            max={1500}
            step={50}
            value={animationSpeed}
            onChange={(event) => setAnimationSpeed(Number(event.target.value))}
            className="mt-1 h-1 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-primary-500"
          />
        </div>
      </div>

      {/* Learning mode toggle */}
      <div className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300">
        <div className="flex flex-col">
          <span className="font-semibold text-slate-200">Learning mode</span>
          <span className="text-[11px] text-slate-500">
            Show detailed explanations and highlighted pseudocode.
          </span>
        </div>
        <button
          type="button"
          onClick={toggleLearningMode}
          className={`ml-3 flex h-6 w-11 items-center rounded-full border border-slate-600 px-0.5 transition-colors ${
            learningMode ? "bg-primary-600" : "bg-slate-800"
          }`}
        >
          <span
            className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
              learningMode ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={resetTree}
        className="mt-auto w-full rounded-md border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
      >
        Reset Tree
      </button>
    </div>
  );
};
