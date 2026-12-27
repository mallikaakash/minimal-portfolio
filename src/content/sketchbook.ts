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
    message: "I joined Wells Fargo as an SDE on the Debt Capital Markets team.",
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
    role: "SDE",
    period: "Aug 2025 - Present",
    about:
      "I build workflows that use AI agents to generate regression test cases for the Debt Capital Markets UI. The agents use business rules to decide what to test and run the checks in Playwright.",
    impact:
      "I also lead the React redesign of the Deal Calendar on the New Issuance Trading Platform and integrate data from multiple vendor APIs. A Copilot agent I built for pull request reviews cut review time by 30%.",
  },
  {
    name: "NeoSapien",
    logo: "neo.svg",
    highlight: "46.5%",
    role: "AI Engineer",
    period: "Aug 2024 - Mar 2025",
    about:
      "I built the retrieval system for Second Brain, NeoSapien’s AI assistant. When someone asks a question, the system finds relevant passages for the model to use in its answer.",
    impact:
      "I tested how passage length, embedding models and prompting strategies affected the answers. I used Qdrant and Firestore for retrieval and storage and cut end-to-end response time by 46.5%.",
  },
  {
    name: "Wells Fargo",
    logo: "wf.svg",
    highlight: "1,200 employees",
    role: "SDE Intern",
    period: "May 2024 - Jul 2024",
    about:
      "The Process Transformation team spent hours matching Jira tasks to people with the right skills. I led a team of three to automate that work for 1,200 employees.",
    impact:
      "We built the matching algorithm in Python and a dashboard in Power Apps backed by Dataverse. The team could assign work in minutes.",
  },
];
export const contracts = [
  {
    name: "SetConnect",
    logo: "set.png",
    highlight: "20 kg",
    role: "ML Engineer",
    period: "Kirloskar Ferrous",
    about:
      "Through SetConnect, I worked directly with the plant team at Kirloskar Ferrous Industries. They wanted to reduce coke use by 20 kg per tonne of iron. I turned readings from two blast furnaces into inputs for a model of coke consumption.",
    impact:
      "Plant staff also needed quick access to live readings and operating procedures. I built a voice assistant that searched plant data and manuals using Redis and answered spoken questions in under two seconds.",
  },
  {
    name: "Attenomics Labs",
    logo: "lab.png",
    highlight: "$200 a month",
    role: "ML Engineer",
    period: "",
    about:
      "Attenomics Labs paid an external AI service to score large volumes of tweets. I trained a smaller DistilBERT model to recognise tweets with similar meanings. It beat the existing service by 10% and saved $200 a month.",
    impact:
      "I also built the retrieval system for a chatbot that helps users find relevant posts when researching a brand.",
  },
  {
    name: "OnTheRecord Technology",
    logo: "record.png",
    highlight: "BlueCat",
    role: "Founding Engineer",
    period: "",
    about:
      "I helped build BlueCat, a desktop app that turns courtroom speech into transcripts.",
    impact:
      "As a founding engineer, I built the infrastructure for the speech recognition models and developed key parts of the desktop interface.",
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
      "I reproduced Netflix’s GenRec recommender. Fixing the training objective and a bug that cut prompts in half improved mean reciprocal rank by 26%. The deployed service answers warm requests in 23 ms.",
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
