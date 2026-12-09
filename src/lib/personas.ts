// The three guides. They differ in manner and in which part of Shubham's story they lead with, never in
// the facts they know: every guide answers from the same knowledge base (see chat-prompt.ts).
// Avatars are original flat-vector busts in one shared style (bold ink outline, two-tone fills, an
// expressive face on a coloured badge). They use character cues only: no logos, emblems or official art,
// and they are easy to replace with original artwork later (src/components/ui/persona-avatar.tsx).
// Site palettes (light + dark) and backdrops are keyed by id in globals.css and src/components/backdrops.

export type PowerId = "clones" | "brief" | "swing" | "detective";

export type Persona = {
  id: string;
  name: string;
  /** Where the character comes from, shown small in the guide switcher. */
  origin: string;
  /** The guide's job, e.g. "The Friendly Guide". */
  role: string;
  /** One line on how this guide talks. */
  temperament: string;
  /** Short welcome line shown at the top of an empty conversation. */
  welcome: string;
  skin: string;
  power: { id: PowerId; label: string; blurb: string };
  /** The questions offered on an empty conversation (five, most useful first). */
  suggestions: string[];
};

/** The neutral "no character" choice. */
export const DEFAULT_PERSONA = "pixel";

/** The guide every first-time visitor meets. */
export const DEFAULT_GUIDE = "spiderman";

export const NEUTRAL = { id: DEFAULT_PERSONA, name: "Assistant", role: "AI assistant" };

export const PERSONAS: Persona[] = [
  {
    id: "spiderman",
    name: "Spider-Man",
    origin: "Superhero",
    role: "The Friendly Guide",
    temperament: "Witty and approachable, like a helpful engineering friend.",
    welcome: "I'm an AI guide to Shubham's work. Ask me anything, or let me show you around.",
    skin: "#ffd9b3",
    power: { id: "swing", label: "Guided tour", blurb: "A narrated swing through the best of the page." },
    suggestions: [
      "Tell me about Shubham's engineering journey.",
      "Which project best demonstrates his skills?",
      "What has he built using AI?",
      "What is his experience with full-stack development?",
      "What kind of opportunities is he looking for?",
    ],
  },
  {
    id: "naruto",
    name: "Naruto",
    origin: "Anime",
    role: "The Motivator",
    temperament: "Energetic and encouraging. Tells the story of how he got here.",
    welcome: "I'm an AI guide to Shubham's journey: how he got here, what he's learning and where he's headed.",
    skin: "#ffd9b3",
    power: { id: "clones", label: "All projects", blurb: "See every project side by side." },
    suggestions: [
      "Tell me about Shubham's engineering journey.",
      "What is he learning right now?",
      "What is he like beyond coding?",
      "What has he built using AI?",
      "What kind of opportunities is he looking for?",
    ],
  },
  {
    id: "pennywise",
    name: "Pennywise",
    origin: "Horror",
    role: "The Technical Investigator",
    temperament: "Analytical and observant, with a hint of mischief. Digs into the details.",
    welcome: "I'm an AI guide to the technical side of Shubham's work: the decisions, challenges and trade-offs.",
    skin: "#e6e8ec",
    power: { id: "detective", label: "Investigate", blurb: "Sweep the light across his projects and open the case files." },
    suggestions: [
      "Which project has the most interesting technical challenge?",
      "What did he learn from building Perplexa?",
      "What did EvoDrive teach him about genetic algorithms?",
      "What is his experience with full-stack development?",
      "What has he built using AI?",
    ],
  },
];

export const PERSONA_IDS = PERSONAS.map((p) => p.id);

export const getPersonaById = (id: string | undefined) => PERSONAS.find((p) => p.id === id);
