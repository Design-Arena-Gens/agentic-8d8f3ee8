"use client";

import { useMemo, useState } from "react";
import {
  LENGTHS,
  SCENARIOS,
  TONES,
  defaultBuilderState,
  generateReply,
  type ReplyBuilderInput
} from "@/lib/templates";

type HistoryItem = {
  id: string;
  reply: string;
  scenarioId: string;
  promptId: string;
  tone: ReplyBuilderInput["tone"];
  length: ReplyBuilderInput["length"];
  createdAt: number;
};

const formatTimestamp = (value: number) => {
  const formatter = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit"
  });
  return formatter.format(value);
};

export default function HomePage() {
  const [builder, setBuilder] = useState<ReplyBuilderInput>(defaultBuilderState);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeScenario = useMemo(
    () => SCENARIOS.find((item) => item.id === builder.scenarioId) ?? SCENARIOS[0],
    [builder.scenarioId]
  );

  const activePrompt = useMemo(
    () => activeScenario.prompts.find((item) => item.id === builder.promptId) ?? activeScenario.prompts[0],
    [activeScenario, builder.promptId]
  );

  const preview = useMemo(() => generateReply(builder), [builder]);

  const handleBuilderChange = <Key extends keyof ReplyBuilderInput>(key: Key, value: ReplyBuilderInput[Key]) => {
    setBuilder((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = () => {
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
    const item: HistoryItem = {
      id,
      reply: preview,
      scenarioId: builder.scenarioId,
      promptId: builder.promptId,
      tone: builder.tone,
      length: builder.length,
      createdAt: Date.now()
    };
    setHistory((prev) => [item, ...prev].slice(0, 12));
    setCopiedId(null);
  };

  const copyToClipboard = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch (error) {
      console.error("Failed to copy", error);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <section className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Pick a scenario</h2>
              <span className="text-xs text-slate-400">{activeScenario.description}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {SCENARIOS.map((scenario) => {
                const active = scenario.id === builder.scenarioId;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => {
                      handleBuilderChange("scenarioId", scenario.id);
                      handleBuilderChange("promptId", scenario.prompts[0].id);
                    }}
                    className={`rounded-xl border px-4 py-3 text-left transition ${
                      active
                        ? "border-primary bg-slate-900/80 shadow-lg shadow-blue-500/10"
                        : "border-slate-800 bg-slate-900/40 hover:border-primary/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-100">{scenario.label}</p>
                    <p className="mt-1 text-xs text-slate-400">{scenario.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-slate-100">Prompt focus</h3>
              <p className="text-xs text-slate-400">{activePrompt.context}</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {activeScenario.prompts.map((prompt) => {
                const active = prompt.id === builder.promptId;
                return (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => handleBuilderChange("promptId", prompt.id)}
                    className={`rounded-lg border px-3 py-3 text-left text-sm transition ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-slate-800 bg-slate-950/40 hover:border-primary/40"
                    }`}
                  >
                    <div className="font-medium text-slate-100">{prompt.label}</div>
                    <div className="mt-1 text-xs text-slate-400">{prompt.context}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm">
                <span className="text-xs uppercase tracking-wide text-slate-400">Recipient name</span>
                <input
                  className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-100 focus:border-primary focus:outline-none"
                  placeholder="e.g. Jamie"
                  value={builder.personName ?? ""}
                  onChange={(event) => handleBuilderChange("personName", event.target.value)}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm">
                <span className="text-xs uppercase tracking-wide text-slate-400">Key detail</span>
                <input
                  className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-100 focus:border-primary focus:outline-none"
                  placeholder="e.g. launch plan"
                  value={builder.keyDetails ?? ""}
                  onChange={(event) => handleBuilderChange("keyDetails", event.target.value)}
                />
              </label>
            </div>

            <label className="flex flex-col gap-2 text-sm">
              <span className="text-xs uppercase tracking-wide text-slate-400">Optional CTA</span>
              <input
                className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-100 focus:border-primary focus:outline-none"
                placeholder="e.g. Mind confirming we\'re still on for noon"
                value={builder.callToAction ?? ""}
                onChange={(event) => handleBuilderChange("callToAction", event.target.value)}
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              <span className="text-xs uppercase tracking-wide text-slate-400">Personal note</span>
              <textarea
                rows={3}
                className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-100 focus:border-primary focus:outline-none"
                placeholder="Add context, empathy, or next steps"
                value={builder.customNote ?? ""}
                onChange={(event) => handleBuilderChange("customNote", event.target.value)}
              />
            </label>
          </div>
        </div>

        <aside className="flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-sm font-semibold text-slate-100">Tone</h3>
            <p className="mt-1 text-xs text-slate-400">{TONES[builder.tone].guide}</p>
            <div className="mt-3 grid gap-2">
              {(Object.keys(TONES) as Array<ReplyBuilderInput["tone"]>).map((toneKey) => {
                const tone = TONES[toneKey];
                const active = toneKey === builder.tone;
                return (
                  <button
                    key={toneKey}
                    type="button"
                    onClick={() => handleBuilderChange("tone", toneKey)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-slate-800 bg-slate-950/40 hover:border-primary/40"
                    }`}
                  >
                    <span className="font-medium text-slate-100">{tone.label}</span>
                    <span className="text-xs text-slate-400">{tone.guide}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-sm font-semibold text-slate-100">Detail level</h3>
            <div className="mt-3 grid gap-2">
              {(Object.keys(LENGTHS) as Array<ReplyBuilderInput["length"]>).map((lengthKey) => {
                const option = LENGTHS[lengthKey];
                const active = lengthKey === builder.length;
                return (
                  <button
                    key={lengthKey}
                    type="button"
                    onClick={() => handleBuilderChange("length", lengthKey)}
                    className={`flex flex-col rounded-lg border px-3 py-2 text-left text-sm transition ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-slate-800 bg-slate-950/40 hover:border-primary/40"
                    }`}
                  >
                    <span className="font-medium text-slate-100">{option.label}</span>
                    <span className="text-xs text-slate-400">{option.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-100">Preview</h3>
              <p className="text-xs text-slate-400">Refresh to log different variations in history.</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard("preview", preview)}
                className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition hover:border-primary hover:bg-primary/20"
              >
                {copiedId === "preview" ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-blue-500/20 transition hover:bg-blue-500"
              >
                Save to history
              </button>
            </div>
          </div>
          <article className="rounded-xl border border-slate-800 bg-slate-950/80 p-5 text-sm leading-relaxed text-slate-100 shadow-inner">
            {preview}
          </article>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-100">History</h3>
            <span className="text-xs text-slate-400">{history.length} replies saved</span>
          </div>
          <div className="flex max-h-96 flex-col gap-3 overflow-y-auto pr-1 scrollbar">
            {history.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-6 text-center text-xs text-slate-500">
                Generate your first SMS reply and it will appear here.
              </p>
            )}
            {history.map((item) => {
              const scenarioMeta = SCENARIOS.find((entry) => entry.id === item.scenarioId);
              const promptMeta = scenarioMeta?.prompts.find((entry) => entry.id === item.promptId);
              return (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      {scenarioMeta?.label ?? "Scenario"} · {promptMeta?.label ?? "Prompt"}
                    </span>
                    <time>{formatTimestamp(item.createdAt)}</time>
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-200">{item.reply}</p>
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] uppercase tracking-wide text-slate-300">
                      {TONES[item.tone].label}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] uppercase tracking-wide text-slate-300">
                      {LENGTHS[item.length].label}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(item.id, item.reply)}
                      className="ml-auto rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary hover:border-primary hover:bg-primary/20"
                    >
                      {copiedId === item.id ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
