import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: (p) => <div className="tablewrap"><table>{p.children}</table></div> }}>{children}</ReactMarkdown>
    </div>
  );
}
