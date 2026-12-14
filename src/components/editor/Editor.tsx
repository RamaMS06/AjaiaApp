"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Toolbar } from "./Toolbar";

type EditorProps = {
  initialContent: Record<string, unknown>;
  editable: boolean;
};

// Only what the product needs; the schema drops everything else (ADR-02).
const extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
  }),
];

export function Editor({ initialContent, editable }: EditorProps) {
  const editor = useEditor({
    extensions,
    content: initialContent,
    editable,
    // Required for SSR: the editor mounts on the client only, avoiding hydration mismatch.
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "tiptap", "aria-label": "Document content", role: "textbox" },
    },
  });

  return (
    <div className="flex flex-1 flex-col">
      <Toolbar editor={editor} disabled={!editable} />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
