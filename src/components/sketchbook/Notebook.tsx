import Link from "next/link";
import { getAllBlogPosts, type BlogPostMeta } from "@/lib/blog";
import { Sketchbook } from "./Sketchbook";
import "./notebook.css";
export function NotebookHeader() {
  return (
    <header>
      <Link className="logo write" href="/#top" aria-label="Aakash Mallik">
        AM.
      </Link>
      <nav>
        <Link className="write" href="/#top">
          About
        </Link>
        <Link className="write" href="/#latest">
          Latest
        </Link>
        <Link className="write" href="/#work">
          Work
        </Link>
        <Link className="write active" href="/blog">
          Writings
        </Link>
        <a className="write box" href="mailto:aakashmallik7777@gmail.com">
          Say hi!
        </a>
      </nav>
    </header>
  );
}
function Entry({ post }: { post: BlogPostMeta }) {
  const { slug, frontmatter: f } = post;
  const [date, duration] = formatEntry(post).split(" / ");
  return (
    <a className="entry" href={"/blog/" + slug}>
      <time dateTime={f.date}>{date}</time>
      <span className="name write">{f.shortTitle || f.title}</span>
      {duration && <span className="duration">{duration}</span>}
      <span className="desc">{f.subtitle || f.tags?.join(", ")}</span>
    </a>
  );
}
export function formatEntry({ frontmatter: f }: BlogPostMeta) {
  const when = new Date(f.date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    when +
    (typeof f.readingTime === "number"
      ? " / " + f.readingTime + " min"
      : f.readingTime === "TBD"
        ? " / In progress"
        : "")
  );
}
export function Contents() {
  const posts = getAllBlogPosts();
  return (
    <Sketchbook mode="notebook">
      <NotebookHeader />
      <main>
        <div className="writingTitle">
          <h1 className="write">
            Writings
            <svg aria-hidden="true" viewBox="0 0 200 14">
              <path d="M1 6L185 1L178 4L199 4L192 10L86 9L9 14L14 10L2 11Z" />
            </svg>
          </h1>
          <a id="resume" hidden>
            Open bookmark
          </a>
        </div>
        <div className="writingList">
          {posts.map((post) => (
            <Entry key={post.slug} post={post} />
          ))}
        </div>
      </main>
      <div className="foot">
        <a href="https://aakashmallik1.substack.com/">Substack</a>
        <a href="https://medium.com/@aakashmallik7777">Medium</a>
        <button id="replay">Replay sketch</button>
        <button id="skip">Skip animation</button>
      </div>
    </Sketchbook>
  );
}
