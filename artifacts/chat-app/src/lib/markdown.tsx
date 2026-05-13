import React from "react";

export function Markdown({ content }: { content: string }) {
  // A very basic markdown renderer that handles paragraphs and simple code blocks
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="prose prose-invert prose-p:leading-relaxed prose-pre:p-0 max-w-none">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const lines = part.slice(3, -3).trim().split("\n");
          const language = lines[0].trim();
          const code = lines.length > 1 && !language.includes(" ") ? lines.slice(1).join("\n") : part.slice(3, -3).trim();
          
          return (
            <pre key={index} className="my-4 p-4 overflow-x-auto text-sm">
              <code>{code}</code>
            </pre>
          );
        }

        const paragraphs = part.split("\n\n").filter(Boolean);
        return paragraphs.map((p, pIndex) => (
          <p key={`${index}-${pIndex}`} className="mb-4 last:mb-0">
            {p}
          </p>
        ));
      })}
    </div>
  );
}
