import type { MarkdownInstance } from "astro";

type Post = MarkdownInstance<{
  title: string;
  description: string | null;
  publishDate: string;
}>;

/**
 * Drop drafts and put the newest post first. Pages pass in their own glob, as
 * importing the posts here changes the order in which the pages load their CSS.
 */
export const publishedPosts = (files: Record<string, Post>): Post[] =>
  Object.values(files)
    .filter((post) => !post.frontmatter.title.includes("DRAFT"))
    .sort(
      (a, b) =>
        +new Date(b.frontmatter.publishDate) -
        +new Date(a.frontmatter.publishDate),
    );

export const formatDate = (publishDate: string) => {
  const date = new Date(publishDate);

  return {
    iso: date.toISOString().slice(0, 10),
    long: date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC", // Publish dates parse as midnight UTC.
    }),
  };
};
