import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders trusted admin-authored markdown (no raw HTML is rendered). GFM adds tables, task lists and strikethrough. */
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children: c }) => (
          <a href={href} rel={href?.startsWith("http") ? "noopener noreferrer" : undefined} target={href?.startsWith("http") ? "_blank" : undefined}>
            {c}
          </a>
        ),
        img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
        table: ({ children: c }) => (
          <div className="overflow-x-auto">
            <table>{c}</table>
          </div>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
