"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

import { InteractiveCardScene } from "@/components/interactive-card-scene";
import { allCommandNames, fixedCommands, generativeCommands } from "@/data/commands";
import { profile } from "@/data/profile";

type HistoryItem = {
  command: string;
  response: string;
  variant?: "normal" | "error" | "funky" | "theme";
};

type PixelBlock = {
  id: number;
  x: number;
  y: number;
};

const prompt = `${profile.handle}@portfolio:~$`;
const terminalThemes = {
  matrix: {
    name: "matrix",
    label: "Matrix",
    primary: "#22c55e",
    primarySoft: "rgba(34, 197, 94, 0.18)",
    border: "#14532d",
    panel: "#171717",
    background: "#000000",
  },
  amber: {
    name: "amber",
    label: "Amber",
    primary: "#f59e0b",
    primarySoft: "rgba(245, 158, 11, 0.18)",
    border: "#78350f",
    panel: "#1c1917",
    background: "#050505",
  },
  cyan: {
    name: "cyan",
    label: "Cyan",
    primary: "#22d3ee",
    primarySoft: "rgba(34, 211, 238, 0.16)",
    border: "#155e75",
    panel: "#111827",
    background: "#020617",
  },
  rose: {
    name: "rose",
    label: "Rose",
    primary: "#fb7185",
    primarySoft: "rgba(251, 113, 133, 0.16)",
    border: "#881337",
    panel: "#18181b",
    background: "#09090b",
  },
} as const;
type ThemeName = keyof typeof terminalThemes;
const cursorOptions = [
  {
    name: "saw",
    icon: "/assets/cursors/saw.png",
    cursor: "url('/assets/cursors/24/saw.png') 6 6, auto",
    description: "cut through noise",
  },
  {
    name: "spade",
    icon: "/assets/cursors/icons8-spade-32.png",
    cursor: "url('/assets/cursors/24/spade.png') 6 6, auto",
    description: "dig deeper",
  },
  {
    name: "axe",
    icon: "/assets/cursors/axe.png",
    cursor: "url('/assets/cursors/24/axe.png') 6 6, auto",
    description: "ship decisively",
  },
  {
    name: "wrench",
    icon: "/assets/cursors/wrench.png",
    cursor: "url('/assets/cursors/24/wrench.png') 6 6, auto",
    description: "fix and tune",
  },
];
const axeCursor = cursorOptions.find((cursor) => cursor.name === "axe")?.cursor;
const themeOptions = Object.values(terminalThemes);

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
  const [now, setNow] = useState<Date | null>(null);
  const [selectedCursor, setSelectedCursor] = useState<string | null>(null);
  const [pixelBlocks, setPixelBlocks] = useState<PixelBlock[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [themeName, setThemeName] = useState<ThemeName>("matrix");
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false);
  const [themePickerIndex, setThemePickerIndex] = useState(0);
  const historyCursorRef = useRef<number | null>(null);
  const draftInputRef = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalScrollRef = useRef<HTMLDivElement>(null);
  const theme = terminalThemes[themeName];
  const themeStyle = {
    "--terminal-bg": theme.background,
    "--terminal-panel": theme.panel,
    "--terminal-primary": theme.primary,
    "--terminal-primary-soft": theme.primarySoft,
    "--terminal-border": theme.border,
  } as CSSProperties;

  useEffect(() => {
    inputRef.current?.focus();
    setNow(new Date());

    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const terminalScroll = terminalScrollRef.current;

    if (!terminalScroll) {
      return;
    }

    terminalScroll.scrollTo({
      top: terminalScroll.scrollHeight,
      behavior: "smooth",
    });
  }, [history, isLoading]);

  async function runCommand(rawCommand: string) {
    const command = rawCommand.trim();

    if (!command || isLoading) {
      return;
    }

    setCommandHistory((items) => {
      if (items[items.length - 1] === command) {
        return items;
      }

      return [...items, command];
    });
    historyCursorRef.current = null;
    draftInputRef.current = "";

    if (command.toLowerCase() === "clear") {
      setHistory([]);
      setPixelBlocks([]);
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

    if (command.toLowerCase() === "naman") {
      setHistory((items) => [
        ...items,
        {
          command,
          response: getNamanMark(),
        },
      ]);
      setInput("");
      return;
    }

    if (command.toLowerCase() === "funky") {
      setHistory((items) => [
        ...items,
        {
          command,
          response: "",
          variant: "funky",
        },
      ]);
      setInput("");
      return;
    }

    if (command.toLowerCase().startsWith("theme")) {
      const [, requestedTheme] = command.toLowerCase().split(/\s+/);

      if (!requestedTheme) {
        setThemePickerIndex(themeOptions.findIndex((themeOption) => themeOption.name === themeName));
        setIsThemePickerOpen(true);
        setHistory((items) => [
          ...items,
          {
            command,
            response: "",
            variant: "theme",
          },
        ]);
        setInput("");
        return;
      }

      if (requestedTheme in terminalThemes) {
        setThemeName(requestedTheme as ThemeName);
        setIsThemePickerOpen(false);
        setHistory((items) => [
          ...items,
          {
            command,
            response: `Theme switched to ${terminalThemes[requestedTheme as ThemeName].label}.`,
          },
        ]);
        setInput("");
        return;
      }

      setHistory((items) => [
        ...items,
        {
          command,
          response: `Unknown theme '${requestedTheme}'.\n\n${getThemeText(themeName)}`,
          variant: "error",
        },
      ]);
      setInput("");
      return;
    }

    setIsThemePickerOpen(false);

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

  function handleShellClick(event: MouseEvent<HTMLElement>) {
    inputRef.current?.focus();

    if (selectedCursor !== axeCursor) {
      return;
    }

    const target = event.target;

    if (target instanceof HTMLElement && target.closest("[data-no-pixel-stamp]")) {
      return;
    }

    setPixelBlocks((blocks) => [
      ...blocks.slice(-119),
      {
        id: Date.now(),
        x: event.clientX,
        y: event.clientY,
      },
    ]);
  }

  return (
    <main
      className="relative flex h-svh max-h-svh min-h-0 flex-col overflow-hidden bg-[var(--terminal-bg)] text-white"
      onClick={handleShellClick}
      style={{ ...themeStyle, cursor: selectedCursor ?? undefined }}
    >
      <div className="pointer-events-none fixed inset-0 z-50">
        {pixelBlocks.map((block) => (
          <div
            className="-translate-x-1/2 -translate-y-1/2 absolute h-3 w-3 bg-[var(--terminal-primary)] shadow-[0_0_10px_var(--terminal-primary)]"
            key={block.id}
            style={{ left: block.x, top: block.y }}
          />
        ))}
      </div>

      <header className="shrink-0 border-[var(--terminal-border)] border-b px-4 py-4 text-center font-mono md:text-left">
        <h1 className="font-bold text-2xl text-[var(--terminal-primary)]">{profile.name}</h1>
        <p className="mt-1 text-gray-400 text-sm">{profile.title}</p>
      </header>

      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(360px,2fr)_minmax(0,3fr)]">
        <aside className="relative hidden min-h-0 overflow-hidden border-[var(--terminal-border)] border-r bg-[var(--terminal-panel)] lg:block">
          <InteractiveCardScene />
        </aside>

        <section className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-[var(--terminal-bg)] font-mono">
          <div className="shrink-0 border-[var(--terminal-border)] border-b px-4 py-3 text-[var(--terminal-primary)] text-xs">
            {allCommandNames.join(" | ")}
          </div>
          <div ref={terminalScrollRef} className="min-h-0 flex-1 overflow-auto px-4 py-5">
            {history.map((item, index) => (
              <div className="mb-5" key={`${item.command}-${index}`}>
                <div className="flex gap-2 text-sm">
                  <span className="text-blue-400">{prompt}</span>
                  <span className="text-[var(--terminal-primary)]">{item.command}</span>
                </div>
                {item.variant === "funky" ? (
                  <FunkyCursorGallery
                    onSelectCursor={setSelectedCursor}
                    selectedCursor={selectedCursor}
                  />
                ) : item.variant === "theme" ? (
                  <ThemePicker
                    currentTheme={themeName}
                    highlightedIndex={themePickerIndex}
                    isOpen={isThemePickerOpen}
                  />
                ) : (
                  <pre
                    className={`mt-2 whitespace-pre-wrap text-sm leading-6 ${
                      item.variant === "error" ? "text-red-400" : "text-zinc-100"
                    }`}
                  >
                    {item.response}
                  </pre>
                )}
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
                className="min-w-0 flex-1 bg-transparent text-[var(--terminal-primary)] outline-none"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={isLoading}
                autoComplete="off"
                spellCheck={false}
                onKeyDown={(event) => {
                  if (isThemePickerOpen) {
                    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                      event.preventDefault();
                      setThemePickerIndex((index) => {
                        const direction = event.key === "ArrowUp" ? -1 : 1;

                        return (index + direction + themeOptions.length) % themeOptions.length;
                      });
                      return;
                    }

                    if (event.key === "Enter") {
                      event.preventDefault();
                      const selectedTheme = themeOptions[themePickerIndex];

                      setThemeName(selectedTheme.name);
                      setIsThemePickerOpen(false);
                      setHistory((items) => [
                        ...items,
                        {
                          command: `theme ${selectedTheme.name}`,
                          response: `Theme switched to ${selectedTheme.label}.`,
                        },
                      ]);
                      setInput("");
                      return;
                    }

                    if (event.key === "Escape") {
                      event.preventDefault();
                      setIsThemePickerOpen(false);
                      return;
                    }
                  }

                  if (event.key === "ArrowUp") {
                    event.preventDefault();

                    if (commandHistory.length === 0) {
                      return;
                    }

                    if (historyCursorRef.current === null) {
                      draftInputRef.current = input;
                      historyCursorRef.current = commandHistory.length - 1;
                    } else {
                      historyCursorRef.current = Math.max(0, historyCursorRef.current - 1);
                    }

                    setInput(commandHistory[historyCursorRef.current] ?? "");
                  }

                  if (event.key === "ArrowDown") {
                    event.preventDefault();

                    if (historyCursorRef.current === null) {
                      return;
                    }

                    if (historyCursorRef.current >= commandHistory.length - 1) {
                      historyCursorRef.current = null;
                      setInput(draftInputRef.current);
                      draftInputRef.current = "";
                      return;
                    }

                    historyCursorRef.current += 1;
                    setInput(commandHistory[historyCursorRef.current] ?? "");
                  }
                }}
              />
            </form>
          </div>
        </section>
      </div>

      <footer className="flex shrink-0 items-center justify-between border-[var(--terminal-border)] border-t bg-[var(--terminal-bg)] px-3 py-2 font-mono text-[var(--terminal-primary)] text-xs">
        <span>{prompt}</span>
        <span>
          {now
            ? now.toLocaleString("en-US", {
                timeZone: profile.timezone,
              })
            : "--"}
        </span>
      </footer>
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

function getThemeText(currentTheme: ThemeName) {
  return [
    "Available themes:",
    ...Object.values(terminalThemes).map((theme) => {
      const marker = theme.name === currentTheme ? "*" : "-";

      return `${marker} ${theme.name}: ${theme.label}`;
    }),
    "",
    "Usage:",
    "theme matrix",
    "theme amber",
    "theme cyan",
    "theme rose",
  ].join("\n");
}

function ThemePicker({
  currentTheme,
  highlightedIndex,
  isOpen,
}: {
  currentTheme: ThemeName;
  highlightedIndex: number;
  isOpen: boolean;
}) {
  return (
    <div className="mt-3 border border-[var(--terminal-border)] bg-zinc-950/70 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-[var(--terminal-primary)] text-sm">Available themes</p>
          <p className="text-zinc-400 text-xs">
            {isOpen ? "Use Up/Down to choose, Enter to apply, Esc to close." : "Type theme to navigate again."}
          </p>
        </div>
        <span className="border border-[var(--terminal-border)] px-2 py-1 text-[10px] text-zinc-500 uppercase tracking-widest">
          {isOpen ? "selecting" : "closed"}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {themeOptions.map((themeOption, index) => {
          const isHighlighted = isOpen && highlightedIndex === index;
          const isCurrent = themeOption.name === currentTheme;

          return (
            <div
              className={`border p-3 transition-colors ${
                isHighlighted
                  ? "border-[var(--terminal-primary)] bg-[var(--terminal-primary-soft)]"
                  : "border-[var(--terminal-border)] bg-black/60"
              }`}
              key={themeOption.name}
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-semibold text-sm text-zinc-100">
                  {isHighlighted ? "> " : ""}
                  {themeOption.label}
                </p>
                {isCurrent ? (
                  <span className="text-[10px] text-[var(--terminal-primary)] uppercase tracking-widest">
                    active
                  </span>
                ) : null}
              </div>
              <div className="flex gap-1.5">
                <span className="h-4 w-8 border border-white/10" style={{ backgroundColor: themeOption.background }} />
                <span className="h-4 w-8 border border-white/10" style={{ backgroundColor: themeOption.panel }} />
                <span className="h-4 w-8 border border-white/10" style={{ backgroundColor: themeOption.primary }} />
              </div>
              <p className="mt-2 font-mono text-[11px] text-zinc-500">theme {themeOption.name}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FunkyCursorGallery({
  onSelectCursor,
  selectedCursor,
}: {
  onSelectCursor: (cursor: string | null) => void;
  selectedCursor: string | null;
}) {
  return (
    <div className="mt-3 border border-[var(--terminal-border)] bg-zinc-950/70 p-3" data-no-pixel-stamp>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-[var(--terminal-primary)] text-sm">Cursor variants</p>
          <p className="text-zinc-400 text-xs">Click a tile to apply it across the portfolio.</p>
        </div>
        <button
          className="border border-[var(--terminal-border)] px-2 py-1 text-[var(--terminal-primary)] text-xs hover:border-[var(--terminal-primary)]"
          onClick={() => onSelectCursor(null)}
          type="button"
        >
          reset
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        {cursorOptions.map((cursor) => {
          const isSelected = selectedCursor === cursor.cursor;

          return (
          <button
            className={`group border bg-black p-2 text-left transition-colors ${
              isSelected ? "border-[var(--terminal-primary)]" : "border-[var(--terminal-border)] hover:border-[var(--terminal-primary)]"
            }`}
            key={cursor.name}
            onClick={() => onSelectCursor(cursor.cursor)}
            style={{ cursor: cursor.cursor }}
            type="button"
          >
            <div className="mb-2 flex h-7 w-7 items-center justify-center border border-[var(--terminal-border)] bg-[var(--terminal-primary-soft)] transition-transform group-hover:-translate-y-0.5">
              <CursorImage alt={`${cursor.name} cursor`} src={cursor.icon} />
            </div>
            <p className="text-[var(--terminal-primary)] text-xs">{cursor.name}</p>
            <p className="mt-1 text-[10px] text-zinc-500 leading-4">{cursor.description}</p>
          </button>
          );
        })}
      </div>
    </div>
  );
}

function CursorImage({ alt, src }: { alt: string; src: string }) {
  return <img alt={alt} className="h-5 w-5 object-contain" draggable={false} src={src} />;
}

function getNamanMark() {
  const sigmaFaces = [
    `⠀⣀⣴⠟⠁⠀⠀⠀⠀⠀⣴⣶⣶⣶⣶⣤⣤⣤⣴⣦⣄⣛⣿⣿⣦⡀
⠀⠀⠀⢀⣾⣿⠏⠀⠀⠀⠀⠀⣤⣴⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⢿⣧
⠀⠀⠀⢻⠋⠀⠀⠀⠀⠀⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣾⠛
⠀⠀⠀⣼⡷⠀⠀⠀⠀⠀⠀⢀⣿⣿⣿⣿⣿⣿⣿⣿⢻⣿⣿⣿⣿⣿⣿⣿⠁⠀
⠀⠀⠀⣿⠃⠀⠀⠀⠀⠀⠀⠘⠛⠛⠛⠛⠛⠻⣽⢟⣇⡟⡿⠿⣿⣿⣿⣿⠀⠀
⠀⠀⠀⠇⠀⠀⠀⠀⠀⠀⢀⡀⠀⠀⢀⡀⠀⠀⠀⣰⣿⠁⠀⠀⠈⠙⣿⣿⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⢓⣶⣾⣿⣟⡃⣀⠀⢻⣿⡀⠤⢤⣄⠑⢿⡇⠀⠀
⠀⠀⠀⢠⠀⠀⠀⠀⠀⠀⢰⣿⣿⣿⣿⣿⠟⠙⠁⣼⣿⣿⣿⣶⣶⣿⣿⡇⠀⠀
⠀⠀⠀⡿⣦⠀⠀⢠⠀⠀⠀⢿⣿⣿⡿⠁⠈⠛⠀⢿⣿⣿⡌⢿⣿⣿⣿⡇⣠⣤
⠀⠀⠀⣇⠁⠀⠀⠸⠀⠀⠀⢸⡿⠿⠇⠀⠀⠀⠀⢀⣥⣾⣷⠀⠹⣿⡿⢰⣿⣿
⠀⠀⠀⢻⠀⠀⠀⡇⠀⠀⢠⢿⠀⡀⠀⢀⣐⣛⣳⠿⠿⠿⢿⡷⠀⣿⡅⣾⣿⣿
⠀⠀⠀⠀⠀⠀⠀⠘⡀⠀⠘⣎⠀⠉⠲⢬⣉⣛⣛⣛⣛⣠⣶⡖⣰⣿⠁⠉⠉⠉
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⢦⠀⠀⢠⣤⣭⣿⣯⣽⣿⣟⡐⠁⠁⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⢷⣄⣽⣿⣿⣿⣿⣿⣿⡿⢰⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⣠⡆⠀⠀⠀⠀⠀⠈⠙⠿⢿⣿⣿⣿⣿⠛⣵⣿⡀⠀⠀⠀⠀⠀`,
    `⠀⣀⡴⠖⠒⠒⢒⣒⡖⠒⠒⠒⠒⠒⠒⠶⠶⠤⣤⣀⣀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⣴⠋⠀⠀⠤⣪⣝⡲⠯⠭⠥⠀⠀⠀⠀⠀⣀⣐⣒⡒⠉⠙⢦⡀⠀⠀
⠀⠀⠀⣼⠃⠀⠈⠰⠫⠋⣀⣀⣀⣀⠀⠃⠀⠀⠀⠸⠀⠀⠀⠈⠆⠀⠀⢧⠀⠀
⠀⣠⡾⠁⠀⡀⠠⠄⢰⣿⠿⠿⢯⣍⣙⣶⠀⠀⢀⣠⣶⣾⣿⠶⠆⠤⠤⢜⢷⡄
⡾⢻⢡⡞⠋⣽⠛⠲⠤⡤⠴⠋⠀⠀⠉⠁⠀⠀⠈⣿⠁⠀⢀⣀⣠⠶⠶⣽⣵⣿
⣇⢠⢸⡥⠶⣟⠛⠶⣤⣀⠀⠀⠀⢲⡖⣂⣀⠀⠀⠈⢳⣦⡀⠉⠉⣽⡄⠰⣻⣿
⠙⣮⡪⠁⠀⠻⣶⣄⣸⣍⠙⠓⠶⣤⣥⣉⣉⠀⠠⠴⠋⠁⣈⣥⣴⣿⡇⠈⣽⠃
⠀⠈⢻⡄⠀⠀⠙⣆⢹⡟⠷⣶⣤⣇⣀⠉⠙⡏⠉⢻⡟⢉⣹⣅⣼⣿⣇⠂⡏⢠
⠀⠀⠀⠻⣄⠀⠀⠈⠻⢦⡀⠀⣽⠉⠛⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣇⡐⡇⠌
⠀⠀⠀⠀⠙⢦⣀⠄⡀⢄⡙⠻⠧⣤⣀⣀⣿⠀⠀⣿⢀⣼⣃⣾⣼⠟⡍⠀⡇⠀
⠀⠀⠀⠀⠀⠀⠉⠓⢮⣅⡚⠵⣒⡤⢄⣉⠉⠉⠉⠉⠉⠉⠉⢀⡢⠤⠀⣐⣷⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠳⢦⣄⡉⠙⠛⠃⠀⠀⠀⠀⠉⠁⢠⠂⠀⠀⡿⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠛⠲⠶⢤⣤⣀⣀⣀⣀⣆⣀⡤⠞⠁⠀`,
  ];
  const randomFace = sigmaFaces[Math.floor(Math.random() * sigmaFaces.length)];

  return [
    "    _   __                         ",
    "   / | / /___ _____ ___  ____ _____ ",
    "  /  |/ / __ `/ __ `__ \\/ __ `/ __ \\",
    " / /|  / /_/ / / / / / / /_/ / / / /",
    "/_/ |_/\\__,_/_/ /_/ /_/\\__,_/_/ /_/ ",
    "",
    "arranging 0s and 1s in just the right order",
    "",
    "This portfolio was made by vibe coding only.",
    "",
    randomFace,
    "",
  ].join("\n");
}
