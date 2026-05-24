import { NextResponse } from "next/server";

import { generativeCommands } from "@/data/commands";
import { getPortfolioContextText } from "@/data/portfolio-context";

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

type ChatRequest = {
  input?: string;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as ChatRequest;
  const input = body.input?.trim();

  if (!input) {
    return NextResponse.json({ message: "Type a command or ask a question." }, { status: 400 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({
      message: getFallbackResponse(input),
    });
  }

  const response = await fetch(getGeminiEndpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      generationConfig: {
        temperature: 0.4,
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: [
            "You are Naman Aggarwal's portfolio assistant inside a terminal UI.",
            "Answer only from the provided portfolio context.",
            "If information is missing, say it is not listed yet.",
            "Keep answers concise, factual, and terminal-friendly.",
            "Do not invent companies, links, dates, education, or achievements.",
                "",
                `Portfolio context:\n${getPortfolioContextText()}`,
                "",
                `User input:\n${input}`,
              ].join("\n"),
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    return NextResponse.json({
      message: getFallbackResponse(input),
    });
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  return NextResponse.json({
    message: data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || getFallbackResponse(input),
  });
}

function getGeminiEndpoint() {
  const apiKey = process.env.GEMINI_API_KEY;
  return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
}

function getFallbackResponse(input: string) {
  const commands = generativeCommands.map((command) => command.name).join(", ");

  return [
    `I received: "${input}"`,
    "",
    "The AI route is wired, but GEMINI_API_KEY is not configured yet.",
    `For now, try one of these portfolio commands: ${commands}.`,
  ].join("\n");
}
