"use client";

import { useEffect, useRef, useState } from "react";

import { allCommandNames, fixedCommands, generativeCommands } from "@/data/commands";
import { profile } from "@/data/profile";

type HistoryItem = {
  command: string;
  response: string;
  variant?: "normal" | "error";
};

const prompt = `${profile.handle}@portfolio:~$`;

export function PortfolioShell() {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([
    {
      command: "welcome",
      response: [
        `Hi, I am ${profile.name}.`,
        "Welcome to my interactive portfolio terminal.",
        "Type 'help' to see commands, or ask a question about my work.",
      ].join("\n"),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isLoading]);

  async function runCommand(rawCommand: string) {
    const command = rawCommand.trim();

    if (!command || isLoading) {
      return;
    }

    if (command.toLowerCase() === "clear") {
      setHistory([]);
      setInput("");
      return;
    }

    if (command.toLowerCase() === "help") {
      setHistory((items) => [
        ...items,
        {
          command,
          response: getHelpText(),
        },
      ]);
      setInput("");
      return;
    }

    setHistory((items) => [...items, { command, response: "Thinking..." }]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: command }),
      });
      const data = (await response.json()) as { message?: string };

      setHistory((items) =>
        items.map((item, index) =>
          index === items.length - 1
            ? { ...item, response: data.message || "No response returned." }
            : item
        )
      );
    } catch {
      setHistory((items) =>
        items.map((item, index) =>
          index === items.length - 1
            ? {
                ...item,
                response: "Unable to reach the portfolio assistant.",
                variant: "error",
              }
            : item
        )
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main
      className="min-h-svh bg-black text-white"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="grid min-h-svh grid-cols-1 lg:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.1fr)]">
        <aside className="relative hidden border-green-900/70 border-r bg-[#050806] lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(34,197,94,0.16),transparent_34%),linear-gradient(180deg,rgba(22,163,74,0.08),transparent)]" />
          <div className="relative flex h-full items-center justify-center p-10">
            <div className="w-full max-w-sm border border-green-500/40 bg-black/70 p-6 font-mono shadow-2xl shadow-green-950/60">
              <div className="mb-6 flex items-center justify-between text-green-400 text-xs">
                <span>IDENTITY CARD</span>
                <span>ONLINE</span>
              </div>
              <div className="mb-8 aspect-[1.6] border border-green-700/80 bg-gradient-to-br from-green-950 via-black to-zinc-950 p-5">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <p className="text-green-300 text-xs">PORTFOLIO ACCESS</p>
                    <h1 className="mt-3 font-semibold text-3xl text-white">{profile.name}</h1>
                    <p className="mt-1 text-green-300">{profile.title}</p>
                  </div>
                  <p className="text-green-500 text-xs">{profile.location} / {profile.timezone}</p>
                </div>
              </div>
              <p className="text-green-100 text-sm leading-6">{profile.summary}</p>
            </div>
          </div>
        </aside>

        <section className="flex min-h-svh flex-col bg-black font-mono">
          <div className="border-green-900 border-b px-4 py-3 text-green-500 text-xs">
            {allCommandNames.join(" | ")}
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            {history.map((item, index) => (
              <div className="mb-5" key={`${item.command}-${index}`}>
                <div className="flex gap-2 text-sm">
                  <span className="text-blue-400">{prompt}</span>
                  <span className="text-green-400">{item.command}</span>
                </div>
                <pre
                  className={`mt-2 whitespace-pre-wrap text-sm leading-6 ${
                    item.variant === "error" ? "text-red-400" : "text-zinc-100"
                  }`}
                >
                  {item.response}
                </pre>
              </div>
            ))}

            <form
              className="flex items-center gap-2 text-sm"
              onSubmit={(event) => {
                event.preventDefault();
                void runCommand(input);
              }}
            >
              <label className="text-blue-400" htmlFor="terminal-input">
                {prompt}
              </label>
              <input
                ref={inputRef}
                id="terminal-input"
                className="min-w-0 flex-1 bg-transparent text-green-400 outline-none"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={isLoading}
                autoComplete="off"
                spellCheck={false}
              />
            </form>
            <div ref={bottomRef} />
          </div>
        </section>
      </div>
    </main>
  );
}

function getHelpText() {
  return [
    "Fixed commands:",
    ...fixedCommands.map((command) => `- ${command.name}: ${command.description}`),
    "",
    "Generative commands:",
    ...generativeCommands.map((command) => `- ${command.name}: ${command.description}`),
    "",
    "You can also ask natural questions about Naman's work.",
  ].join("\n");
}
