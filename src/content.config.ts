import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const status = z.enum(["proposed", "implemented", "verified"]);

const architecture = defineCollection({
  loader: glob({ pattern: "*/index.md", base: "./src/content/architecture", generateId: ({ entry }) => entry.split("/")[0]! }),
  schema: z
    .object({
      title: z.string(),
      summary: z.string(),
      status,
      updated: z.coerce.date(),
      technologies: z.array(z.string()),
      order: z.number().default(100),
      draft: z.boolean().default(false),
      repo: z.url().optional(),
      video: z.url().optional(),
      // SVG files that sit next to the Markdown file.
      diagrams: z
        .array(
          z.object({
            file: z.string(),
            smallFile: z.string().optional(),
            title: z.string(),
            description: z.string(),
            status,
          }),
        )
        .default([]),
      evidence: z
        .array(z.object({ claim: z.string(), check: z.string(), result: z.string(), date: z.coerce.date() }))
        .default([]),
    })
    .refine((study) => study.status !== "verified" || study.evidence.length > 0, {
      path: ["evidence"],
      error: "A case study marked verified must list its evidence.",
    }),
});

const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    technologies: z.array(z.string()),
    order: z.number().default(100),
    draft: z.boolean().default(false),
    // Band color. An SVG with the same file name as the project is drawn beside the text.
    color: z.enum(["peach", "lilac", "yellow", "mint"]).default("peach"),
    // Set to false to list a project only on the Projects page.
    home: z.boolean().default(true),
    url: z.url().optional(),
    linkLabel: z.string().optional(),
    caseStudy: reference("architecture").optional(),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    published: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { architecture, projects, articles };
