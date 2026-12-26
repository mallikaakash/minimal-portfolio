import Image from "next/image";

const captures = {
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
  kind: keyof typeof captures;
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
        <Image
          src={`/sketchbook/projects/${kind}.webp`}
          alt={captures[kind].alt}
          width={1200}
          height={captures[kind].height}
          loading="eager"
          unoptimized
        />
        <span>{captures[kind].caption}</span>
      </div>
    </>
  );
}
