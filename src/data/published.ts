import { getCollection } from "astro:content";

// Drafts show in `npm run dev` and are left out of production builds.
const visible = (entry: { data: { draft: boolean } }) => import.meta.env.DEV || !entry.data.draft;

export async function getCaseStudies() {
  return (await getCollection("architecture", visible)).sort((a, b) => a.data.order - b.data.order);
}

export async function getProjects() {
  return (await getCollection("projects", visible)).sort((a, b) => a.data.order - b.data.order);
}

export async function getArticles() {
  return (await getCollection("articles", visible)).sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}
