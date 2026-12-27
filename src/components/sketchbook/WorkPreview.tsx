import Image from "next/image";

const captures = {
  digest: {
    height: 805,
    caption: "Digest reader",
    alt: "A highlighted paper and its study chat in Digest",
  },
  rlm: {
    height: 1015,
    caption: "Research RLM dashboard",
    alt: "The terminal showing a paper analysis and the model’s working variables",
  },
  khet: {
    height: 675,
    caption: "Khet Sarathi demo",
    alt: "Voice messages in the WhatsApp farming assistant demo",
  },
  genrec: {
    height: 675,
    caption: "Experiment notes",
    alt: "GenRec experiment notes on reproducing the Netflix recommender",
  },
  graph: {
    caption: "Graph editor",
    height: 671,
    alt: "WalGraph editor showing an imported graph and its selected relationship",
  },
  story: {
    caption: "KathaAI homepage",
    height: 675,
    alt: "KathaAI homepage with the Start Creating Now action beside a typewriter",
  },
  rides: {
    caption: "Driver dashboard",
    height: 580,
    alt: "NammaYatri driver dashboard showing a sample ride request and pickup details",
  },
};

export function WorkPreview({
  kind,
  title,
}: {
  kind: keyof typeof captures | "weights";
  title: string;
}) {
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
        {kind === "weights" ? (
          <div className="benchmark">
            <b>Python tool calls</b>
            <div>
              Base{" "}
              <em>
                <i style={{ width: "33%" }} />
              </em>
              33%
            </div>
            <div>
              Edited{" "}
              <em>
                <i style={{ width: "50%" }} />
              </em>
              50%
            </div>
            <span>BFCL v4 · 100 held-out examples</span>
          </div>
        ) : (
          <>
            <Image
              src={`/sketchbook/projects/${kind}.webp`}
              alt={captures[kind].alt}
              width={1200}
              height={captures[kind].height}
              loading="eager"
              unoptimized
            />
            <span>{captures[kind].caption}</span>
          </>
        )}
      </div>
    </>
  );
}
