import "server-only";
import { marked, type Token, type Tokens } from "marked";
import type { JSONContent } from "@tiptap/react";
import { IMPORT_EXTENSIONS, IMPORT_MAX_BYTES, MAX_CONTENT_CHARS } from "@/lib/contracts";
import { PayloadTooLargeError, UnsupportedMediaTypeError, ValidationError } from "@/server/errors";

const DEFAULT_TITLE = "Untitled document";
const MAX_TITLE_LENGTH = 200;
const MAX_HEADING_LEVEL = 3;

export type ImportedDocument = { title: string; content: JSONContent };

type Mark = { type: "bold" | "italic" };

// Conversion walks marked's tokens instead of going through HTML: no DOM is needed on the
// server, and only nodes the editor schema knows can ever be produced (ADR-02, ADR-07).

function inlineNodes(tokens: Token[] | undefined, marks: Mark[] = []): JSONContent[] {
  return mergeText((tokens ?? []).flatMap((token) => inlineToken(token, marks)));
}

/** Joins neighbouring text nodes with identical marks, as ProseMirror would on load. */
function mergeText(nodes: JSONContent[]): JSONContent[] {
  return nodes.reduce<JSONContent[]>((merged, node) => {
    const last = merged[merged.length - 1];
    const same = JSON.stringify(last?.marks) === JSON.stringify(node.marks);
    if (last?.type === "text" && node.type === "text" && same) {
      last.text = `${last.text}${node.text}`;
      return merged;
    }
    return [...merged, node];
  }, []);
}

// Same order as the editor schema, so stored JSON matches what TipTap itself would write.
const MARK_ORDER: Mark["type"][] = ["bold", "italic"];

function textNode(text: string, marks: Mark[]): JSONContent[] {
  if (text === "") return [];
  const ordered = [...marks].sort(
    (a, b) => MARK_ORDER.indexOf(a.type) - MARK_ORDER.indexOf(b.type),
  );
  return [{ type: "text", text, ...(ordered.length > 0 && { marks: ordered }) }];
}

function inlineToken(token: Token, marks: Mark[]): JSONContent[] {
  switch (token.type) {
    case "strong":
      return inlineNodes((token as Tokens.Strong).tokens, [...marks, { type: "bold" }]);
    case "em":
      return inlineNodes((token as Tokens.Em).tokens, [...marks, { type: "italic" }]);
    case "br":
      return [{ type: "hardBreak" }];
    case "escape":
      return textNode(decodeEntities(token.raw.slice(1)), marks);
    case "link":
    case "del":
      // Links and strikethrough are not in the schema; keep the words.
      return inlineNodes((token as Tokens.Link).tokens, marks);
    default: {
      // A soft line break inside a Markdown paragraph renders as a space.
      const text = "text" in token ? String(token.text) : token.raw;
      return textNode(text.replace(/\n/g, " "), marks);
    }
  }
}

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function paragraph(content: JSONContent[]): JSONContent {
  return content.length > 0 ? { type: "paragraph", content } : { type: "paragraph" };
}

function listItem(item: Tokens.ListItem): JSONContent {
  const blocks = item.tokens.flatMap(blockToken);
  return { type: "listItem", content: blocks.length > 0 ? blocks : [paragraph([])] };
}

function blockToken(token: Token): JSONContent[] {
  switch (token.type) {
    case "heading": {
      const { depth, tokens } = token as Tokens.Heading;
      const level = Math.min(depth, MAX_HEADING_LEVEL);
      return [{ type: "heading", attrs: { level }, content: inlineNodes(tokens) }];
    }
    case "paragraph":
    case "text":
      return [paragraph(inlineNodes((token as Tokens.Paragraph).tokens))];
    case "list": {
      const list = token as Tokens.List;
      return [
        { type: list.ordered ? "orderedList" : "bulletList", content: list.items.map(listItem) },
      ];
    }
    case "blockquote":
      return (token as Tokens.Blockquote).tokens.flatMap(blockToken);
    case "code":
      return textToParagraphs((token as Tokens.Code).text);
    case "space":
    case "hr":
      return [];
    default:
      // Raw HTML and anything else becomes plain text, never markup.
      return textToParagraphs(token.raw.trim());
  }
}

/** Blank-line separated blocks become paragraphs; single newlines become line breaks. */
function textToParagraphs(text: string): JSONContent[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block !== "")
    .map((block) =>
      paragraph(
        block
          .split("\n")
          .flatMap((line, index): JSONContent[] => [
            ...(index > 0 ? [{ type: "hardBreak" }] : []),
            ...textNode(line.trimEnd(), []),
          ]),
      ),
    );
}

function normalize(source: string): string {
  return source.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
}

function finish(blocks: JSONContent[]): JSONContent {
  return { type: "doc", content: blocks.length > 0 ? blocks : [paragraph([])] };
}

function titleFromFilename(filename: string): string {
  return filename.replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, "");
}

function plainText(tokens: Token[] | undefined): string {
  return inlineNodes(tokens)
    .map((node) => node.text ?? "")
    .join("");
}

function pickTitle(candidate: string, filename: string): string {
  const title = candidate.trim() || titleFromFilename(filename).trim() || DEFAULT_TITLE;
  return title.slice(0, MAX_TITLE_LENGTH);
}

export function convertMarkdown(source: string, filename: string): ImportedDocument {
  const tokens = marked.lexer(normalize(source));
  const firstHeading = tokens.find((token): token is Tokens.Heading => token.type === "heading");
  return {
    title: pickTitle(plainText(firstHeading?.tokens), filename),
    content: finish(tokens.flatMap(blockToken)),
  };
}

export function convertPlainText(source: string, filename: string): ImportedDocument {
  return {
    title: pickTitle("", filename),
    content: finish(textToParagraphs(normalize(source))),
  };
}

// Browsers often send an empty or generic type for .md, so the extension decides and the
// MIME type only rules out files that are clearly something else.
// A file with no known type is sent as application/octet-stream in multipart uploads.
const ALLOWED_MIME_TYPES = [
  "text/markdown",
  "text/x-markdown",
  "text/plain",
  "application/octet-stream",
  "",
];

const NOT_TEXT_MESSAGE = "The file isn't valid UTF-8 text";
const SUPPORTED_MESSAGE = `Only ${IMPORT_EXTENSIONS.join(" and ")} files can be imported`;

function extensionOf(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot === -1 ? "" : filename.slice(dot).toLowerCase();
}

function checkUpload(file: File): void {
  if (!(IMPORT_EXTENSIONS as readonly string[]).includes(extensionOf(file.name))) {
    throw new UnsupportedMediaTypeError(SUPPORTED_MESSAGE);
  }
  const mime = file.type.split(";")[0].trim().toLowerCase();
  if (!ALLOWED_MIME_TYPES.includes(mime)) throw new UnsupportedMediaTypeError(SUPPORTED_MESSAGE);
  if (file.size > IMPORT_MAX_BYTES) throw new PayloadTooLargeError("File is larger than 1 MB");
  if (file.size === 0) throw new ValidationError("The file is empty");
}

/** Validates an uploaded file and converts it; nothing is stored or rendered as-is. */
export async function convertUpload(file: File): Promise<ImportedDocument> {
  checkUpload(file);
  const bytes = await file.arrayBuffer();
  let source: string;
  try {
    source = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ValidationError(NOT_TEXT_MESSAGE);
  }
  if (source.includes("\0")) throw new ValidationError(NOT_TEXT_MESSAGE);
  const imported =
    extensionOf(file.name) === ".md"
      ? convertMarkdown(source, file.name)
      : convertPlainText(source, file.name);
  // Markdown can expand a lot (every list item becomes several nodes). A document the editor
  // could never save again must not be created.
  if (JSON.stringify(imported.content).length > MAX_CONTENT_CHARS) {
    throw new PayloadTooLargeError("The file is too large once converted to a document");
  }
  return imported;
}
