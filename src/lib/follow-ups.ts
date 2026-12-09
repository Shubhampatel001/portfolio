// Context-aware follow-up questions. Pure client-side pattern matching: no extra model calls and
// no new facts. Every suggestion is a question the knowledge base can answer (see data/resume.ts).

type Topic = { match: RegExp; ask: string[] };

const TOPICS: Topic[] = [
  { match: /perplexa|rag\b|retrieval|vector|embedding/i, ask: ["What did he learn from building Perplexa?", "Is there a live demo of Perplexa?", "What else has he built using AI?"] },
  { match: /farmaid|loan|agricultur/i, ask: ["What was his role in the FarmAid team?", "What technologies did FarmAid use?", "Is there a live demo of FarmAid?"] },
  { match: /evodrive|genetic|dijkstra|driving/i, ask: ["What did EvoDrive teach him about genetic algorithms?", "How was Dijkstra's algorithm used in EvoDrive?", "What is the NEAT Flappy Bird project?"] },
  { match: /flappy|neat|neuro/i, ask: ["How did the NEAT agent improve over generations?", "What did he learn from the Flappy Bird project?", "Tell me about EvoDrive."] },
  { match: /legal docs|legal-docs|legal document/i, ask: ["What did he learn from Legal Docs?", "Which project best demonstrates his skills?"] },
  { match: /\bai\b|machine learning|genai|\bml\b/i, ask: ["Which AI project should I look at first?", "What is his experience with full-stack development?", "What is he learning right now?"] },
  { match: /full.?stack|java|spring|angular|react|next\.?js|skills?|tech stack/i, ask: ["Which project shows his full-stack skills?", "Tell me about his work at LTM.", "What has he built using AI?"] },
  { match: /\bltm\b|ltimindtree|guidewire|experience|intern|work(ed)?\b|role/i, ask: ["Has he led a team?", "What did he build at LTM?", "Which project best demonstrates his skills?"] },
  { match: /journey|background|education|kiit|study|studied|story/i, ask: ["What is he working on now?", "What is he like beyond coding?", "Which project best demonstrates his skills?"] },
  { match: /looking for|opportunit|open to|hiring|role|position|availab/i, ask: ["Which project best demonstrates his skills?", "What is his experience with full-stack development?", "How can I contact him?"] },
  { match: /beyond|outside|hobb|running|mountain|trek|volunteer|video edit/i, ask: ["Tell me about his engineering journey.", "Does he do any volunteering?", "What is he working on now?"] },
  { match: /contact|email|linkedin|resume|reach/i, ask: ["Which project best demonstrates his skills?", "What kind of opportunities is he looking for?"] },
];

const DEFAULTS = ["Which project best demonstrates his skills?", "What is his experience with full-stack development?", "How can I contact him?"];

/** Up to three follow-ups for the last exchange, skipping anything already asked. */
export function followUps(question: string, answer: string, asked: string[]): string[] {
  const seen = new Set(asked.map((q) => q.trim().toLowerCase()));
  const pool: string[] = [];
  // The question decides the topic first; the answer only breaks ties.
  for (const src of [question, answer]) {
    for (const t of TOPICS) if (t.match.test(src)) pool.push(...t.ask);
  }
  pool.push(...DEFAULTS);
  const out: string[] = [];
  for (const q of pool) {
    const key = q.toLowerCase();
    if (seen.has(key) || out.some((o) => o.toLowerCase() === key)) continue;
    out.push(q);
    if (out.length === 3) break;
  }
  return out;
}
