import Link from "next/link"
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getAllBlogPosts, getBlogPost, slugifyHeading } from "@/lib/blog";
import { NotebookHeader, formatEntry } from "@/components/sketchbook/Notebook";
import { Sketchbook } from "@/components/sketchbook/Sketchbook";
import { Figure } from "@/components/blog/Figure";
// Recursively pull the plain text out of a React node (for heading anchors).
function nodeToText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeToText).join("");
  if (typeof node === "object" && "props" in node) {
    return nodeToText(
      (node as React.ReactElement<{ children?: React.ReactNode }>).props
        .children,
    );
  }
  return "";
}

function Hl({ children }: { children?: React.ReactNode }) {
  return <mark>{children}</mark>;
}
function Sidenote({ children }: { children?: React.ReactNode }) {
  return <span className="aside">{children}</span>;
}
const mdxComponents = {
  Sidenote,
  Hl,
  Highlight: Hl,
  Figure,
  // Give headings stable ids so the table of contents can link to them.
  h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 id={slugifyHeading(nodeToText(children))} {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 id={slugifyHeading(nodeToText(children))} {...props}>
      {children}
    </h3>
  ),
  // Override default elements for better styling
  a: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      {...props}
    >
      {children}
    </a>
  ),
};

export function generateStaticParams() {
  return getAllBlogPosts().map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
function published(slug: string) {
  const posts = getAllBlogPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  if (i === -1) notFound();
  return { meta: posts[i], next: posts[(i + 1) % posts.length] };
}
export async function generateMetadata({ params }: Props) {
  const {
    meta: { frontmatter: f },
  } = published((await params).slug);
  return {
    title: f.title,
    description: f.description,
    openGraph: { type: "article", publishedTime: f.date, tags: f.tags },
  };
}
export default async function Article({ params }: Props) {
  const { slug } = await params;
  const { meta, next } = published(slug);
  const post = getBlogPost(slug);
  if (!post) notFound();
  const source =
    meta.frontmatter.substackUrl ||
    meta.frontmatter.externalUrls?.find((u) => u.url)?.url;
  return (
    <Sketchbook mode="article">
      <NotebookHeader />
      <main>
        <article id="reader" data-slug={slug}>
          <div className="readingbar">
            <Link href="/#writings">All writings</Link>
            <button id="bookmark">Bookmark</button>
          </div>
          <div id="meta" className="date write">
            {formatEntry(meta)}
          </div>
          <h1 className="write" id="heading">
            {meta.frontmatter.title}
          </h1>
          <div className="prose">
            <MDXRemote source={post.content} components={mdxComponents} />
          </div>
          <div className="controls">
            <Link href="/#writings">All writings</Link>
            {source && <a href={source}>Original post</a>}
            <a href={"/blog/" + next.slug}>Next entry</a>
          </div>
        </article>
      </main>
      <div id="progress" />
    </Sketchbook>
  );
}
