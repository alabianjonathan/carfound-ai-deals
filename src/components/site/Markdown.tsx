import ReactMarkdown from "react-markdown";

/** Renders trusted admin-authored markdown (no raw HTML is rendered). */
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        a: ({ href, children: c }) => (
          <a href={href} rel={href?.startsWith("http") ? "noopener noreferrer" : undefined} target={href?.startsWith("http") ? "_blank" : undefined}>
            {c}
          </a>
        ),
        img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
