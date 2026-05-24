import { NextResponse } from "next/server";

import { generativeCommands } from "@/data/commands";
import { getPortfolioContextText } from "@/data/portfolio-context";

const OPENAI_ENDPOINT = "https://api.openai.com/v1/chat/completions";

type ChatRequest = {
  input?: string;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as ChatRequest;
  const input = body.input?.trim();

  if (!input) {
    return NextResponse.json({ message: "Type a command or ask a question." }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      message: getFallbackResponse(input),
    });
  }

  const response = await fetch(OPENAI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content: [
            "You are Naman Aggarwal's portfolio assistant inside a terminal UI.",
            "Answer only from the provided portfolio context.",
            "If information is missing, say it is not listed yet.",
            "Keep answers concise, factual, and terminal-friendly.",
            "Do not invent companies, links, dates, education, or achievements.",
          ].join(" "),
        },
        {
          role: "user",
          content: `Portfolio context:\n${getPortfolioContextText()}\n\nUser input:\n${input}`,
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
    choices?: Array<{ message?: { content?: string } }>;
  };

  return NextResponse.json({
    message: data.choices?.[0]?.message?.content?.trim() || getFallbackResponse(input),
  });
}

function getFallbackResponse(input: string) {
  const commands = generativeCommands.map((command) => command.name).join(", ");

  return [
    `I received: "${input}"`,
    "",
    "The AI route is wired, but OPENAI_API_KEY is not configured yet.",
    `For now, try one of these portfolio commands: ${commands}.`,
  ].join("\n");
}
