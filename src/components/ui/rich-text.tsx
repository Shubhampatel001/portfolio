import { Fragment, type ReactNode } from "react";

/**
 * A small, dependency-free markdown subset for chat answers: paragraphs, bullet and numbered lists,
 * headings, fenced code, and inline **bold**, `code`, [links](https://...) and bare URLs.
 * Raw HTML is never rendered, and only http(s) and mailto links become anchors.
 */

const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\((?:https?:\/\/|mailto:)[^\s)]+\)|https?:\/\/[^\s)]*[^\s).,;:!?])/g;

function Link({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="break-words font-medium text-[var(--color-accent)] underline underline-offset-2 hover:opacity-80"
    >
      {children}
    </a>
  );
}

function Inline({ text }: { text: string }) {
  const parts = text.split(INLINE);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>;
        if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
          return (
            <code key={i} className="rounded bg-[var(--color-surface-hover)] px-1 py-0.5 font-mono text-[0.85em]">
              {p.slice(1, -1)}
            </code>
          );
        }
        const md = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (md) return <Link key={i} href={md[2]}>{md[1]}</Link>;
        if (/^https?:\/\//.test(p)) return <Link key={i} href={p}>{p}</Link>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "code"; text: string };

function parse(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.trim().startsWith("```")) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) body.push(lines[i++]);
      i++; // closing fence (or end of a stream that is still mid-block)
      blocks.push({ kind: "code", text: body.join("\n") });
      continue;
    }
    const heading = /^#{1,4}\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ kind: "h", text: heading[1] });
      i++;
      continue;
    }
    const ul = /^\s*[-*•]\s+(.*)$/;
    const ol = /^\s*\d+[.)]\s+(.*)$/;
    const kind = ul.test(line) ? "ul" : ol.test(line) ? "ol" : null;
    if (kind) {
      const re = kind === "ul" ? ul : ol;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i])) items.push(re.exec(lines[i++])![1]);
      blocks.push({ kind, items });
      continue;
    }
    const para: string[] = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !/^\s*([-*•]|\d+[.)])\s+/.test(lines[i]) && !lines[i].trim().startsWith("```") && !/^#{1,4}\s/.test(lines[i])) {
      para.push(lines[i++].trim());
    }
    blocks.push({ kind: "p", text: para.join(" ") });
  }
  return blocks;
}

export function RichText({ text }: { text: string }) {
  const blocks = parse(text);
  return (
    <div className="space-y-2.5">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "h":
            return (
              <p key={i} className="font-semibold">
                <Inline text={b.text} />
              </p>
            );
          case "ul":
          case "ol": {
            const Tag = b.kind;
            return (
              <Tag key={i} className={b.kind === "ul" ? "list-disc space-y-1 pl-5" : "list-decimal space-y-1 pl-5"}>
                {b.items.map((l, j) => (
                  <li key={j}>
                    <Inline text={l} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "code":
            return (
              <pre key={i} className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-hover)] p-3 font-mono text-[12px] leading-relaxed">
                <code>{b.text}</code>
              </pre>
            );
          default:
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            );
        }
      })}
    </div>
  );
}
