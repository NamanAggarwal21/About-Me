import { contact } from "./contact";
import { education } from "./education";
import { experience } from "./experience";
import { profile } from "./profile";
import { projects } from "./projects";
import { skills } from "./skills";

export const portfolioContext = {
  profile,
  projects,
  skills,
  experience,
  education,
  contact,
};

export function getPortfolioContextText() {
  return JSON.stringify(portfolioContext, null, 2);
}
