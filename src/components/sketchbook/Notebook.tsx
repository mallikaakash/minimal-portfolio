import Link from "next/link"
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
const drawings = [
  function Icon0() {
    return (
      <svg className="art" viewBox="0 0 90 90">
        <path fill="#a4c9ea" d="M7 27L80 23L84 72L10 76Z" />
        <path fill="#f6a480" d="M7 28L3 16L74 4L78 16Z" />
        <path d="M15 25L23 13M34 22L42 10M53 19L60 7M12 39L79 35M20 28L28 38M42 26L51 37M64 25L71 36" />
        <path fill="#fffced" d="M39 45L40 67L59 55Z" />
      </svg>
    );
  },
  function Icon1() {
    return (
      <svg className="art" viewBox="0 0 90 90">
        <path fill="#f7ce78" d="M8 18L77 14L82 68L12 73Z" />
        <path fill="#fff9e8" d="M10 30L78 27L81 68L12 72Z" />
        <path d="M15 24L17 24M23 23L25 23M32 23L34 23M34 41L22 51L35 60M55 39L70 48L57 58M49 35L41 64" />
      </svg>
    );
  },
  function Icon2() {
    return (
      <svg className="art" viewBox="0 0 90 90">
        <path d="M16 18L72 43L14 69L70 17L15 44L73 70M15 18L70 17M14 69L73 70" />
        <g fill="#b5d5b1">
          <circle cx="15" cy="18" r="8" />
          <circle cx="15" cy="44" r="8" />
          <circle cx="14" cy="69" r="8" />
        </g>
        <g fill="#f6b28b">
          <circle cx="70" cy="17" r="8" />
          <circle cx="72" cy="43" r="8" />
          <circle cx="73" cy="70" r="8" />
        </g>
      </svg>
    );
  },
];
function Entry({ post }: { post: BlogPostMeta }) {
  const { slug, frontmatter: f } = post;
  const Icon = drawings[f.icon ?? 1] ?? drawings[1];
  return (
    <a className="entry" href={"/blog/" + slug}>
      <Icon />
      <div>
        <div className="date write">{formatEntry(post)}</div>
        <div className="name write">{f.shortTitle || f.title}</div>
        <div className="desc write">{f.subtitle || f.tags?.join(", ")}</div>
      </div>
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
        <div id="spread">
          <div className="left">
            <h1 className="write">
              My notebook
              <svg viewBox="0 0 400 26">
                <path d="M0 8L380 1L367 4L395 6L400 19L250 20L259 22L8 25L18 21L1 20Z" />
              </svg>
            </h1>
            <div className="by blue write">Aakash Mallik</div>
            <canvas
              id="desk"
              width="1312"
              height="1199"
              aria-label="Aakash writing at his desk"
            ></canvas>
            <div className="caption write">
              Notes on things I’m figuring out.
            </div>
          </div>
          <div className="right">
            <i className="ribbon"></i>
            <div className="head">
              <h2 className="write">Contents</h2>
            </div>
            {posts.map((post) => (
              <Entry key={post.slug} post={post} />
            ))}
            <div className="social">
              <a className="write" href="https://aakashmallik1.substack.com/">
                Substack
              </a>
              <a className="write" href="https://medium.com/@aakashmallik7777">
                Medium
              </a>
            </div>
          </div>
          <div id="coils" aria-hidden="true">
            {Array.from({ length: 15 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      </main>
      <div className="foot">
        <button id="replay">Replay sketch</button>
        <button id="skip">Skip animation</button>
        <a id="resume" hidden>
          Open bookmark
        </a>
      </div>
    </Sketchbook>
  );
}
