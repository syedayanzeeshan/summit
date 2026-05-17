export default function MarkdownBlock({ text, clamp = false }) {
  const lines = text.split("\n");
  const nodes = [];
  let list = [];
  let code = [];
  let inCode = false;

  const flushList = () => {
    if (!list.length) return;
    nodes.push(
      <ul key={`ul-${nodes.length}`} className="my-3 list-disc space-y-1 pl-5">
        {list.map((item, index) => <li key={index}>{inline(item)}</li>)}
      </ul>
    );
    list = [];
  };

  const flushCode = () => {
    if (!code.length) return;
    nodes.push(<pre key={`pre-${nodes.length}`}>{code.join("\n")}</pre>);
    code = [];
  };

  lines.forEach((line) => {
    if (line.startsWith("```")) {
      if (inCode) {
        inCode = false;
        flushCode();
      } else {
        flushList();
        inCode = true;
      }
      return;
    }
    if (inCode) {
      code.push(line);
      return;
    }
    if (line.startsWith("### ")) {
      flushList();
      nodes.push(<h3 key={`h3-${nodes.length}`}>{inline(line.slice(4))}</h3>);
      return;
    }
    if (line.startsWith("## ")) {
      flushList();
      nodes.push(<h2 key={`h2-${nodes.length}`}>{inline(line.slice(3))}</h2>);
      return;
    }
    if (line.startsWith("# ")) {
      flushList();
      nodes.push(<h1 key={`h1-${nodes.length}`}>{inline(line.slice(2))}</h1>);
      return;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      list.push(line.replace(/^\s*[-*]\s+/, ""));
      return;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      list.push(line.replace(/^\s*\d+\.\s+/, ""));
      return;
    }
    flushList();
    if (line.trim()) nodes.push(<p key={`p-${nodes.length}`}>{inline(line)}</p>);
  });

  flushList();
  flushCode();

  return (
    <div className={`markdown-body text-[12px] ${clamp ? "max-h-[520px] overflow-auto pr-2" : ""}`}>
      {nodes}
    </div>
  );
}

function inline(text) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index} className="text-[var(--text-primary)]">{part.slice(2, -2)}</strong>;
    return <span key={index}>{part}</span>;
  });
}
