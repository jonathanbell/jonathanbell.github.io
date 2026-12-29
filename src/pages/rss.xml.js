import rss from "@astrojs/rss";
import { publishedPosts } from "../posts";

export async function GET(context) {
  const posts = publishedPosts(
    import.meta.glob("./blog/*.md", { eager: true }),
  );

  // `compiledContent()` resolves to the post HTML Astro already rendered.
  const items = await Promise.all(
    posts.map(async (post) => ({
      link: post.url,
      title: post.frontmatter.title,
      pubDate: post.frontmatter.publishDate,
      content: await post.compiledContent(),
      description:
        post.frontmatter.description ||
        `Jonathan Bell - ${post.frontmatter.title}`,
    })),
  );

  return rss({
    title: "Jonathan Bell, Software Developer",
    description: "Jonathan Bell, software developer & photographer from Canada",
    site: context.site,
    items,
    customData: "<language>en</language>",
  });
}
