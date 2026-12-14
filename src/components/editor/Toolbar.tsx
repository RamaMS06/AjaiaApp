"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  BoldIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  Redo2Icon,
  UnderlineIcon,
  Undo2Icon,
} from "lucide-react";
import { ToolbarButton } from "./ToolbarButton";

type ToolbarProps = {
  editor: Editor | null;
  /** Viewers get a toolbar that is visible but inert. */
  disabled: boolean;
};

function Divider() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-border" />;
}

export function Toolbar({ editor, disabled }: ToolbarProps) {
  // Re-render only when one of these flags changes, not on every keystroke.
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      underline: editor?.isActive("underline") ?? false,
      h1: editor?.isActive("heading", { level: 1 }) ?? false,
      h2: editor?.isActive("heading", { level: 2 }) ?? false,
      h3: editor?.isActive("heading", { level: 3 }) ?? false,
      bulletList: editor?.isActive("bulletList") ?? false,
      orderedList: editor?.isActive("orderedList") ?? false,
      canUndo: editor?.can().undo() ?? false,
      canRedo: editor?.can().redo() ?? false,
    }),
  });

  if (!editor || !state) return <div role="toolbar" aria-label="Formatting" className="h-11" />;
  const chain = () => editor.chain().focus();
  const off = disabled;

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap items-center gap-0.5 border-b px-4 py-2"
    >
      <ToolbarButton
        label="Bold (Ctrl+B)"
        icon={BoldIcon}
        active={state.bold}
        disabled={off}
        onClick={() => chain().toggleBold().run()}
      />
      <ToolbarButton
        label="Italic (Ctrl+I)"
        icon={ItalicIcon}
        active={state.italic}
        disabled={off}
        onClick={() => chain().toggleItalic().run()}
      />
      <ToolbarButton
        label="Underline (Ctrl+U)"
        icon={UnderlineIcon}
        active={state.underline}
        disabled={off}
        onClick={() => chain().toggleUnderline().run()}
      />
      <Divider />
      <ToolbarButton
        label="Heading 1"
        icon={Heading1Icon}
        active={state.h1}
        disabled={off}
        onClick={() => chain().toggleHeading({ level: 1 }).run()}
      />
      <ToolbarButton
        label="Heading 2"
        icon={Heading2Icon}
        active={state.h2}
        disabled={off}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      />
      <ToolbarButton
        label="Heading 3"
        icon={Heading3Icon}
        active={state.h3}
        disabled={off}
        onClick={() => chain().toggleHeading({ level: 3 }).run()}
      />
      <Divider />
      <ToolbarButton
        label="Bulleted list"
        icon={ListIcon}
        active={state.bulletList}
        disabled={off}
        onClick={() => chain().toggleBulletList().run()}
      />
      <ToolbarButton
        label="Numbered list"
        icon={ListOrderedIcon}
        active={state.orderedList}
        disabled={off}
        onClick={() => chain().toggleOrderedList().run()}
      />
      <Divider />
      <ToolbarButton
        label="Undo (Ctrl+Z)"
        icon={Undo2Icon}
        disabled={off || !state.canUndo}
        onClick={() => chain().undo().run()}
      />
      <ToolbarButton
        label="Redo (Ctrl+Shift+Z)"
        icon={Redo2Icon}
        disabled={off || !state.canRedo}
        onClick={() => chain().redo().run()}
      />
    </div>
  );
}
