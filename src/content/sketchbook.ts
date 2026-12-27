export const updates = [
  {
    href: "https://github.com/mallikaakash/digest/releases/tag/v0.5.1",
    date: "2026-12-21",
    when: "21 Dec 2026",
    message:
      "I released Digest v0.5.1. You can now read articles offline with their figures.",
  },
  {
    href: "#experience",
    date: "2025-08",
    when: "Aug 2025",
    message: "I joined Wells Fargo as a software developer.",
  },
  {
    href: "#research",
    date: "2025",
    when: "2025",
    message: "IEEE IGARSS accepted my paper and awarded me a travel grant.",
  },
];
export const roles = [
  {
    name: "Wells Fargo",
    logo: "wf.svg",
    highlight: "30%",
    role: "Software Developer",
    period: "Aug 2025 - Present",
    about:
      "I work on the New Issuance Trading Platform, which teams use to manage debt capital markets deals. I own the redesign of the Deal Calendar in React and connect it to several vendors’ APIs.",
    impact:
      "I built a multi-agent workflow that uses business rules to choose tools and run regression tests in Playwright. I also built a Copilot agent that reviews pull requests and cut review time by 30%.",
  },
  {
    name: "NeoSapien",
    logo: "neo.svg",
    highlight: "46.5%",
    role: "AI Engineer",
    period: "Aug 2024 - Mar 2025",
    about:
      "I built the retrieval pipeline behind Second Brain, NeoSapien’s question-answering assistant. I tested how splitting documents into different-sized passages and changing the embedding model affected what the assistant could find.",
    impact:
      "I compared Self-Discover and chain-of-thought prompting and used Qdrant and Firestore for retrieval and storage. The time from asking a question to getting an answer fell by 46.5%.",
  },
  {
    name: "Wells Fargo",
    logo: "wf.svg",
    highlight: "1,200 employees",
    role: "SDE Intern",
    period: "May 2024 - Jul 2024",
    about:
      "In the Process Transformation team, I led a team of three building a way to match Jira tasks to employees based on their skills. Assigning work by hand used to take hours.",
    impact:
      "We built the matching system in Python and a dashboard with Power Apps and Dataverse. The new workflow took minutes and served 1,200 employees.",
  },
];
export const contracts = [
  {
    name: "SetConnect",
    logo: "set.png",
    highlight: "20 kg",
    role: "ML Engineer",
    period: "KFIL",
    about:
      "I worked with the team at Kirloskar Ferrous Industries Limited to model coke consumption across two blast furnaces. Their goal was to use 20 kg less coke per tonne of iron. I built the model inputs from readings on hot metal, slag, gas, coke and sinter.",
    impact:
      "I also built a voice assistant so plant staff could ask about live readings and operating procedures. A ReAct agent searched the data and manuals using Redis vector search and returned answers in under two seconds.",
  },
  {
    name: "Attenomics Lab",
    logo: "lab.png",
    highlight: "$200 a month",
    role: "ML Engineer",
    period: "",
    about:
      "I trained a DistilBERT model to score tweets by meaning. Using triplet loss, I taught it to put similar tweets closer together and unrelated ones farther apart.",
    impact:
      "The model beat the paid LLM scoring service by 10%. Replacing that service saved $200 a month. I also built the hybrid retrieval system that finds relevant material for the brand insights chatbot.",
  },
  {
    name: "OnTheRecord Technology",
    logo: "record.png",
    highlight: "BlueCat",
    role: "Founding Engineer",
    period: "",
    about:
      "As a founding engineer, I worked on BlueCat, a desktop app for courtroom transcription.",
    impact:
      "I built the infrastructure that runs the speech-to-text models and developed key parts of the desktop interface.",
  },
];
export const projects = [
  {
    name: "Digest",
    preview: "digest" as const,
    period: "December 2026",
    about:
      "An offline reader for research papers. I can annotate PDFs, sketch in the margins and search across my library. With a model connected, I can trace answers back to the original passages.",
    url: "https://github.com/mallikaakash/digest",
    demo: {
      label: "Take the tour",
      url: "https://digest-paper-reader.vercel.app/#tour",
    },
  },
  {
    name: "Weight-Space Programming",
    preview: "weights" as const,
    period: "November 2026",
    about:
      "We made three targeted edits to the weights of SmolLM2-360M without fine-tuning. On 100 held-out Python tool calls, the model got 50 right, up from 33.",
    url: "https://github.com/mallikaakash/weight-space-programming",
  },
  {
    name: "GenRec",
    preview: "genrec" as const,
    period: "September 2026",
    about:
      "I reproduced Netflix’s recommender with Qwen2.5-0.5B. Fixing training and prompt truncation raised mean reciprocal rank by 26% on Amazon Beauty. Warm GPU requests take 23 ms.",
    url: "https://github.com/mallikaakash/genrec",
    notes: "/blog/Genrec",
  },
  {
    name: "Research RLM",
    preview: "rlm" as const,
    period: "August 2026",
    about:
      "I built a recursive language model engine from scratch. The model writes code to explore a paper in a sandbox, then calls itself to examine smaller sections. A terminal dashboard shows each step.",
    url: "https://github.com/mallikaakash/research-rlm",
  },
  {
    name: "Khet Sarathi",
    preview: "khet" as const,
    period: "June 2025",
    about:
      "A WhatsApp assistant for farmers in 11 languages. Farmers can send voice notes, crop photos or market receipts to ask about crop care, local prices and weather.",
    url: "https://github.com/mallikaakash/Khet-Sarathi",
    demo: { label: "Watch demo", url: "https://youtu.be/ymTH8WDIFfA" },
  },
  {
    name: "WalGraph",
    preview: "graph" as const,
    period: "March 2025",
    about:
      "A graph database on Sui and Walrus. Run Cypher-like queries and explore the results visually.",
    url: "https://github.com/violinadoley/WalGraph",
  },
  {
    name: "KathaAI",
    preview: "story" as const,
    period: "March 2025",
    about:
      "We built a writing assistant that keeps characters and plot consistent across chapters. We used it to generate a 107-page horror novel.",
    url: "https://github.com/mallikaakash/Katha.Ai",
  },
  {
    name: "Smart Ride Matching",
    preview: "rides" as const,
    period: "March 2025",
    about:
      "A masked autoencoder predicts pickup demand. The driver dashboard pairs those forecasts with a custom fare calculator.",
    url: "https://github.com/mallikaakash/TGBH-StackedPitha",
  },
];
