import { marked } from "marked";
import DOMPurify from "dompurify";

function MessageContent({ content }) {
  const rawHtml = marked.parse(content || "");
  const safeHtml = DOMPurify.sanitize(rawHtml);

  return (
    <div
      className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 prose-strong:font-semibold prose-code:bg-gray-100 prose-code:px-1 prose-code:rounded"
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}

export { MessageContent };
