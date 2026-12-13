import type { Article } from "./types";

function sourceId(number: number) {
  return `article-source-${number}`;
}

export function Cite({ n }: { n: number }) {
  return (
    <a href={`#${sourceId(n)}`}>
      <span>Source </span>
      {n}
    </a>
  );
}

export function ArticleSources({ sources }: { sources: NonNullable<Article["sources"]> }) {
  return (
    <>
      <h2>Sources</h2>
      <ol>
        {sources.map((source, index) => (
          <li id={sourceId(index + 1)} key={source.href} tabIndex={-1}>
            <a href={source.href} target="_blank" rel="noopener noreferrer">
              {source.label}
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
