const notes = {
  graph: ["Explore a graph", "Sui · Walrus · D3.js"],
  story: ["From outline to audiobook", "Gemini · Sarvam AI"],
  rides: ["Finding the next pickup", "Demand prediction · Dynamic fares"],
  review: ["30% less review time", "AI-assisted GitHub pull requests"],
  search: ["46.5% lower latency", "Retrieval with Firestore and Qdrant"],
  match: ["98% less assignment time", "Matching skills for about 1,200 people"],
  plant: ["Iron plant fieldwork", "Target savings of 20 kg of coke per tonne"],
  language: ["Semantic scoring", "DistilBERT · About $200 saved monthly"],
  audio: ["BlueCat", "Courtroom audio to written transcripts"],
};
export type Sketch = keyof typeof notes;
function Illustration({ kind }: { kind: Sketch }) {
  switch (kind) {
    case "graph":
    case "match":
    case "language":
      return (
        <>
          <path d="M30 49L88 21L152 56L210 22L262 51M30 49L94 91L152 56L211 91L262 51M88 21L94 91L210 22L211 91M152 56L30 49" />
          {[
            [30, 49],
            [88, 21],
            [94, 91],
            [152, 56],
            [210, 22],
            [211, 91],
            [262, 51],
          ].map(([x, y], i) => (
            <circle
              key={i}
              style={{ animationDelay: i * 65 + "ms" }}
              cx={x}
              cy={y}
              r={i === 3 ? 16 : 10}
              fill={["#f7c775", "#a9cce9", "#b3d9b5"][i % 3]}
            />
          ))}
          <path className="trace" d="M30 49L88 21L152 56L211 91L262 51" />
        </>
      );
    case "rides":
      return (
        <>
          <path
            fill="#e8f1dc"
            d="M6 15L91 6L190 18L284 6L282 101L187 108L91 97L6 107Z"
          />
          <path
            stroke="#9eaf98"
            d="M42 11L74 99M99 8L121 70L117 99M179 17L171 70L196 107M244 14L220 102M9 35L282 78M9 90L166 49L281 25M92 7L91 97M190 19L187 107"
          />
          <path
            stroke="#83c7e1"
            strokeWidth="8"
            d="M11 61Q82 25 136 67T279 55"
          />
          <path className="trace" d="M35 79L104 62L98 39L159 49L232 34" />
          <path fill="#ec8c6a" d="M232 37C200 7 258 -12 232 37Z" />
          <circle cx="232" cy="17" r="4" fill="white" />
          <circle cx="35" cy="79" r="6" fill="#ffd179" />
        </>
      );
    case "plant":
      return (
        <>
          <path
            d="M12 97H276M58 95L64 22H84L88 96M102 94L107 38H125L129 96"
            fill="#f0ae8b"
          />
          <path fill="#bdd2db" d="M32 96V57L84 75V58L134 75V59L183 72V96Z" />
          <path d="M46 83H56M73 83H84M105 83H115M142 83H155M199 94V40M199 94H269" />
          <path className="trace" d="M203 53L218 64L233 58L247 77L266 84" />
        </>
      );
    case "story":
    case "review":
      return (
        <>
          <path
            fill="#ffe6a2"
            d="M28 20Q108 4 145 26Q210 6 261 17V99Q199 87 144 103Q88 91 28 101Z"
          />
          <path
            fill="#fffdf6"
            d="M36 10Q103 1 144 21Q186 1 253 9L252 91Q189 80 144 98Q84 78 36 92Z"
          />
          <path d="M144 21V98M52 27Q91 21 123 31M52 40Q88 34 129 45M52 54Q84 49 106 56M52 69Q94 63 123 73M163 34Q196 21 235 26M163 48Q198 37 223 40" />
          <path
            className="trace"
            d={
              kind === "review"
                ? "M183 64L198 76L224 53"
                : "M162 67Q173 54 170 67T187 63T201 64T231 59"
            }
          />
        </>
      );
    default:
      return (
        <>
          <path fill="#e6f0f8" d="M10 12L280 9L278 101L12 103Z" />
          <path d="M153 18V92M169 33H252M169 46H234M169 59H257M169 72H215" />
          {kind === "audio" ? (
            <path
              className="trace"
              d="M23 55H39L45 34L51 78L60 19L68 91L76 42L84 68L94 23L105 81L114 45L121 54H140"
            />
          ) : (
            <>
              <circle cx="72" cy="47" r="24" fill="white" />
              <path className="trace" d="M89 64L117 88" />
            </>
          )}
        </>
      );
  }
}
export function WorkPreview({ kind, title }: { kind: Sketch; title: string }) {
  return (
    <>
      <h3>
        <button
          type="button"
          className="previewTrigger"
          aria-label={"Preview " + title}
          aria-expanded="false"
          aria-controls={"preview-" + kind}
        >
          {title}
        </button>
      </h3>
      <div hidden className="workPreview" id={"preview-" + kind} role="note">
        <svg aria-hidden="true" viewBox="0 0 290 112">
          <Illustration kind={kind} />
        </svg>
        <b>{notes[kind][0]}</b>
        <span>{notes[kind][1]}</span>
      </div>
    </>
  );
}
