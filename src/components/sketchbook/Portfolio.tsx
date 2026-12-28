import { profile } from "@/content/data";
import { Activity } from "./Activity";
import Link from "next/link";
import { WorkPreview } from "./WorkPreview";
import { WritingList } from "./Notebook";
import { contracts, roles, projects, updates } from "@/content/sketchbook";
function Header() {
  return (
    <header className="paint">
      <a className="logo" href="#top" aria-label="Aakash Mallik">
        AM<span>.</span>
      </a>
      <nav>
        <a href="#top" className="active">
          About
          <svg viewBox="0 0 70 7">
            <path d="M1 5Q30 0 69 3M7 6L58 5" />
          </svg>
        </a>
        <a href="#work">Work</a>
        <a href="#writings">Writings</a>
        <a href="#latest">Latest</a>
        <a className="box" href="mailto:aakashmallik7777@gmail.com">
          <svg preserveAspectRatio="none" viewBox="0 0 140 48">
            <path d="M3 4Q70 0 137 3L139 44Q77 47 2 45L3 2M7 46L60 47" />
          </svg>
          <svg width="23" height="20" viewBox="0 0 24 20">
            <path d="M2 3L22 2L23 18H1Z M2 4L12 12L22 3" />
          </svg>
          Say hi!
        </a>
      </nav>
    </header>
  );
}
function Introduction() {
  return (
    <section id="about">
      <figure>
        <canvas
          width="1312"
          height="1199"
          aria-label="Chibi Aakash writing in a notebook"
        ></canvas>
        <div className="note paint">
          that&apos;s me!
          <svg
            className="portraitPointer"
            aria-hidden="true"
            viewBox="0 0 88 54"
          >
            <path d="M78 3C80 34 40 43 43 23C46 9 70 37 9 43M21 33Q14 39 7 43L22 50" />
          </svg>
          <svg aria-hidden="true" viewBox="0 0 80 10">
            <path d="M5 6Q31 1 79 5M25 8Q51 5 66 7" />
          </svg>
        </div>
      </figure>
      <article>
        <div className="paint">
          <span className="hi">Hey, I&apos;m</span>
          <h1>
            Aakash Mallik
            <svg viewBox="0 0 500 32">
              <path d="M5 13L72 9L44 7L319 6L491 3L483 8L500 10L489 14L493 20L319 23L402 25L4 29L13 24L0 21L14 18Z" />
            </svg>
          </h1>
        </div>
        <div className="role paint">
          Forward Deployed Engineer &amp; Generalist
        </div>
        <p className="paint">
          I’m an SDE at <em>Wells Fargo</em>. I build AI agents that generate
          regression test cases for our Debt Capital Markets UI.
        </p>
        <p className="paint">
          I’ve also worked as an AI engineer at NeoSapien and consulted for
          Kirloskar Ferrous Industries and Attenomics Labs. I like sitting down
          with customers, seeing where they get stuck and building tools that
          make their work easier.
        </p>
        <p className="paint education">
          I studied Electrical and Electronics Engineering at NITK Surathkal,
          with a minor in Computer Science.
        </p>
        <div className="links paint">
          <a
            className="socialStamp"
            data-handle="@mallikaakash"
            aria-label="GitHub"
            href="https://github.com/mallikaakash"
          >
            <svg viewBox="0 0 24 24">
              <path d="M9 22v-4M16 22v-4q0-2-1-2c5-1 7-4 5-9l-.2-4-4 2q-4-1-8 0L4 3v4q-3 8 6 9l-1 2" />
              <path className="catTail" d="M9 18c-4 1-4-2-6-3" />
            </svg>
          </a>
          <a
            className="socialStamp"
            data-handle="Aakash Mallik"
            aria-label="LinkedIn"
            href="https://linkedin.com/in/aakash-mallik-82b99423b/"
          >
            <svg viewBox="0 0 24 24">
              <path d="M2 2L22 1.8L22.5 22L2 22.3ZM7 10v8M11 10v8m0-5c0-4 7-5 7 0v5" />
              <path className="inDot" d="M7 6v.6" />
            </svg>
          </a>
          <a
            className="socialStamp"
            data-handle="@malliktwts"
            aria-label="X"
            href="https://x.com/malliktwts"
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 3H8L21 21H16Z" />
              <path className="xStroke" d="M20 3L4 21" />
            </svg>
          </a>
          <a
            className="socialStamp"
            data-handle={profile.name}
            aria-label="Google Scholar"
            href={profile.social.scholar}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M1 8L12 2.5L23 8L12 13.5Z" />
              <path d="M5 10.5L5.5 16Q12 21 18.5 16L19 10M22 9V16L21 19H23L22 16" />
            </svg>
          </a>
          <a
            className="resume"
            href="/Aakash_Resume.pdf"
            aria-haspopup="dialog"
            aria-controls="resumeReader"
          >
            Résumé
          </a>
        </div>
      </article>
    </section>
  );
}
function Latest() {
  return (
    <div id="latest" className="notice" aria-label="Latest updates">
      <div className="noticeTitle">
        <svg className="pinArt" viewBox="0 0 52 57" aria-hidden="true">
          <path d="M26 32L9 53L21 29" />
          <path
            fill="#ef9470"
            d="M10 17Q25 23 29 6L44 18Q27 25 36 39Q17 39 10 17Z"
          />
          <path fill="#ffc49f" d="M26 6Q34 2 43 12T42 21Q33 20 26 6Z" />
          <path d="M17 24L26 22M20 28L24 27" />
        </svg>
        <h2>Latest</h2>
      </div>
      <div className="bulletins">
        {updates.map((item) => (
          <a key={item.message} href={item.href}>
            <time dateTime={item.date}>{item.when}</time>
            <span>{item.message}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
function WorkLine({ text, highlight }: { text: string; highlight: string }) {
  const [before, after] = text.split(highlight);
  return (
    <p>
      {before}
      {after !== undefined && (
        <>
          <mark>{highlight}</mark>
          {after}
        </>
      )}
    </p>
  );
}

function CompanyStamp({ logo }: { logo: string }) {
  return (
    <svg className="stamp" aria-hidden="true" viewBox="0 0 64 64">
      <path
        fill="#fffdf8"
        d="M4 9Q4 4 10 4L55 3Q61 4 60 10L61 55Q60 61 55 60L9 61Q3 61 4 53Z"
      />
      <image
        href={"/sketchbook/logos/" + logo}
        x="7"
        y="7"
        width="50"
        height="50"
      />
      <path d="M2 32L3 8Q3 2 10 3L34 2M28 62L57 61Q62 61 62 54L61 43" />
    </svg>
  );
}
const markers = [
  ["#ffda80", "M18 20L25 13L24 34M18 35L30 34"],
  ["#acd9c1", "M15 19C20 7 37 12 27 24L15 35Q23 33 33 34"],
  ["#b2d6f7", "M16 16Q31 8 30 17Q29 21 22 23C38 20 32 39 15 33"],
  ["#ffb9a0", "M23 12L13 28L34 26M29 14L27 36"],
  ["#d4c3f6", "M32 13L18 14L16 24C32 16 38 34 23 35Q17 36 14 32"],
];
function SectionTitle({ number, title }: { number: number; title: string }) {
  const [colour, digit] = markers[number - 1];
  return (
    <div className="chapter">
      <svg className="art" viewBox="0 0 48 48" aria-hidden="true">
        <path
          fill={colour}
          d="M24 4C36 2 45 12 44 25S35 44 22 44C10 44 3 35 4 23S13 4 26 4Z"
        />
        <path d="M6 17Q9 3 28 2M42 31Q38 44 23 46" strokeWidth="1.1" />
        <path d={digit} strokeWidth="2.7" />
      </svg>
      <h2>{title}</h2>
      {title === "Projects" && (
        <span className="previewHint">
          <svg viewBox="0 0 61 37" aria-hidden="true">
            <path d="M58 6C36 0 13 5 8 32M3 21L8 33L18 25" />
          </svg>
          Try a preview
        </span>
      )}
    </div>
  );
}
function Experience({ freelance = false }: { freelance?: boolean }) {
  const jobs = freelance ? contracts : roles;
  return (
    <div id={freelance ? "freelance" : "experience"} className="paint">
      <SectionTitle
        number={freelance ? 2 : 1}
        title={freelance ? "Freelance & contracts" : "Experience"}
      />
      <div className="track">
        {jobs.map((job) => (
          <div className="job" key={job.name + job.role}>
            <CompanyStamp logo={job.logo} />
            <div className="jobTitle">
              <h3>{job.name}</h3>
              <small>{job.role}</small>
              {job.period && <span className="period">{job.period}</span>}
            </div>
            <div className="workCopy">
              <WorkLine text={job.about} highlight={job.highlight} />
              <WorkLine text={job.impact} highlight={job.highlight} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function Projects() {
  return (
    <div id="projects" className="paint">
      <SectionTitle number={4} title="Projects" />
      <div className="projectList">
        {projects.map((project) => (
          <div className="projectRow" key={project.name}>
            <div className="projectTitle">
              <WorkPreview title={project.name} kind={project.preview} />
              <small>{project.period}</small>
            </div>
            <div className="workCopy">
              <p>{project.about}</p>
              <div className="projectLinks">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={project.name + " on GitHub"}
                >
                  GitHub
                </a>
                {project.demo && (
                  <a href={project.demo.url} target="_blank" rel="noopener">
                    {project.demo.label}
                  </a>
                )}
                {project.notes && (
                  <Link href={project.notes}>Experiment notes</Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function Research() {
  return (
    <div id="research">
      <SectionTitle number={3} title="Research" />
      <div className="papers">
        <div>
          <svg className="folio" viewBox="0 0 86 90" aria-hidden="true">
            <path
              fill="#ef9e89"
              d="M18 49L8 84L24 75L33 85L42 54L53 86L61 74L79 79L63 44Z"
            />
            <circle fill="#ffdd7c" cx="41" cy="33" r="29" />
            <circle cx="41" cy="33" r="24" />
            <path
              fill="#fff4bd"
              d="M40 15L46 27L60 29L50 38L52 51L41 44L29 51L31 37L21 28L35 27Z"
            />
          </svg>
          <div className="workCopy">
            <h3>Awards</h3>
            <ul>
              <li>
                <strong>SUI Overflow 2025</strong>
                <p>
                  WalGraph was the <mark>global runner-up</mark> in the
                  Programmable Storage track.
                </p>
              </li>
              <li>
                <strong>KukuFM National Project K 2025</strong>
                <p>
                  KathaAI placed <mark>second</mark> among 100+ teams. Our
                  story engine kept characters consistent across a 107-page
                  horror novel.
                </p>
              </li>
              <li>
                <strong>Great Bangalore Hackathon 2025</strong>
                <p>
                  Our ride-matching project placed in the <mark>top five</mark>
                  {" "}of our track at a hackathon with over 100 teams.
                </p>
              </li>
            </ul>
          </div>
        </div>
        <div className="grants">
          <svg className="folio" viewBox="0 0 86 90" aria-hidden="true">
            <path fill="#c8ddf3" d="M5 15L55 8L67 74L14 85Z" />
            <path fill="#fffdf6" d="M18 3L60 5L78 22L73 83L15 77Z" />
            <path fill="#ffdb84" d="M60 5L58 23L78 22Z" />
            <path d="M27 17L49 18M26 26L44 27M26 36L64 38M29 47L28 65L62 67M32 60L41 53L50 57L62 46" />
          </svg>
          <div className="workCopy">
            <h3>Papers &amp; grants</h3>
            <ul>
              <li>
                <strong>IEEE IGARSS 2024 · Athens</strong>
                <a
                  className="pub"
                  href="https://ieeexplore.ieee.org/document/10641651"
                  target="_blank"
                  rel="noopener"
                >
                  QGAPHnet: QGA Based Hybrid QLSTM Model for Soil Moisture
                  Estimation
                </a>
              </li>
              <li>
                <strong>IEEE IGARSS 2025 · Brisbane</strong>
                <p>
                  <a
                    href="https://2025.ieeeigarss.org/view_paper.php?PaperNum=6175&SessionID=1141"
                    target="_blank"
                    rel="noopener"
                  >
                    AQSpaceNet
                  </a>{" "}
                  · First author, near-real-time air quality index prediction
                  with a hybrid state-space LSTM.
                </p>
                <p>
                  <a
                    href="https://doi.org/10.1109/IGARSS55030.2025.11242814"
                    target="_blank"
                    rel="noopener"
                  >
                    MOBOCEAN
                  </a>{" "}
                  · Co-author, multi-objective bilevel optimization for ocean
                  acidification.
                </p>
                <p>
                  I received a <mark>fully funded travel grant</mark> and a
                  registration fee waiver.
                </p>
              </li>
              <li>
                <strong>0G Labs</strong>
                <p>
                  I received two grants totaling about <mark>₹60,000</mark> to
                  build a vector database.
                </p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
function Bookshelf() {
  return (
    <div id="bookshelf" className="paint">
      <div className="row">
        <h2>Stickers</h2>
        <svg className="rule" preserveAspectRatio="none" viewBox="0 0 800 6">
          <path d="M0 4Q200 1 399 3T800 2M500 5L785 3" />
        </svg>
        <button className="random">
          <svg width="27" height="27" viewBox="0 0 30 30" aria-hidden="true">
            <path fill="#ffe49e" d="M6 2Q16 4 28 7L23 28L2 23Z" />
            <path
              strokeWidth="3.6"
              d="M10 8h.1M20 11h.1M15 15h.1M9 19h.1M19 22h.1"
            />
          </svg>
          Surprise me
        </button>
      </div>
      <div className="library">
        <div
          className="shelf"
          role="group"
          tabIndex={0}
          aria-describedby="sticker-help"
          aria-label="Books on my wooden tree shelf"
        >
          <div className="shelfGuide">
            <div className="intro">Drag the shelf. Pick a book to read a note.</div>
            <svg className="shelfPointer" viewBox="0 0 60 55" aria-hidden="true">
              <path d="M3 5C43 0 55 21 41 48M36 36L40 50L53 42" />
            </svg>
          </div>
          {/* The ink animation samples this exact local photo at native resolution. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="tree"
            width={420}
            height={1024}
            src="/sketchbook/bookshelf-sticker.png"
            alt="My zigzag wooden bookshelf with stacks of books and headphones in the bottom cubby"
          />
          <canvas className="wash" aria-hidden="true" hidden />
        </div>
        <span id="sticker-help" hidden>
          Use arrow keys to move the sticker, Home to centre it and Tab to
          browse books.
        </span>
        <span className="spineLabel" aria-hidden="true" hidden />
      </div>
    </div>
  );
}
export function Portfolio() {
  return (
    <>
      <main id="top">
        <Header />
        <Introduction />
        <Activity />
        <div id="work">
          <Experience />
          <Experience freelance />
          <Research />
          <Projects />
        </div>
        <div id="writings">
          <div className="writingHeading">
            <SectionTitle number={5} title="Writings" />
            <a id="resume" hidden>
              Open bookmark
            </a>
          </div>
          <WritingList />
          <div className="writingLinks">
            <a href="https://aakashmallik1.substack.com/">Substack</a>
            <a href="https://medium.com/@aakashmallik7777">Medium</a>
          </div>
        </div>
        <Latest />
        <Bookshelf />
      </main>
      <dialog aria-labelledby="title">
        <div className="notepaper">
          <button id="close" aria-label="Close note" autoFocus>
            ×
          </button>
          <div aria-live="polite" aria-atomic="true" id="page">
            <div id="number"></div>
            <h2 id="title"></h2>
            <div id="author"></div>
            <div id="text">
              <p id="story"></p>
              <p id="thought"></p>
            </div>
          </div>
          <div className="browse" aria-label="Browse notes">
            <button id="previous">Previous book</button>
            <button id="next">Next book</button>
          </div>
        </div>
      </dialog>
      <aside className="profilePeek" aria-hidden="true" hidden>
        <div className="profilePhoto" />
        <div className="scholarCard">
          <b>{profile.name}</b>
          <span>NITK Surathkal</span>
          <span>Machine Learning</span>
        </div>
        <strong />
      </aside>
      <aside className="resumePeek" aria-hidden="true" hidden>
        <div />
        Click to read
      </aside>
      <dialog id="resumeReader" aria-label="Aakash Mallik’s résumé">
        <div className="resumeTools">
          <button type="button" aria-pressed="false">
            Zoom in
          </button>
          <a href="/Aakash_Resume.pdf" target="_blank" rel="noopener">
            Open PDF
          </a>
          <a href="/Aakash_Resume.pdf" download>
            Download
          </a>
          <button type="button" aria-label="Close résumé">
            ×
          </button>
        </div>
        <div className="resumeSheet" tabIndex={0} aria-label="Résumé page">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sketchbook/resume-preview.png"
            loading="lazy"
            width={1530}
            height={1980}
            alt="Aakash Mallik’s one-page résumé. Open PDF for selectable text and links."
          />
        </div>
      </dialog>
    </>
  );
}
