export const fixedCommands = [
  {
    name: "help",
    description: "Show available commands",
  },
  {
    name: "clear",
    description: "Clear the terminal",
  },
] as const;

export const generativeCommands = [
  {
    name: "about",
    description: "Generate a concise overview",
  },
  {
    name: "projects",
    description: "Discuss projects and impact",
  },
  {
    name: "skills",
    description: "Explain technical strengths",
  },
  {
    name: "experience",
    description: "Summarize work experience",
  },
  {
    name: "education",
    description: "Show education and certifications",
  },
  {
    name: "contact",
    description: "Show contact links",
  },
  {
    name: "resume",
    description: "Point to resume details",
  },
] as const;

export const allCommandNames = [
  ...fixedCommands.map((command) => command.name),
  ...generativeCommands.map((command) => command.name),
];
