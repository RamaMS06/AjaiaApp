import { readFileSync } from "node:fs";
import { getSchema } from "@tiptap/core";
import { Node as ProseNode } from "@tiptap/pm/model";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import { IMPORT_MAX_BYTES } from "@/lib/contracts";
import { convertMarkdown, convertPlainText, convertUpload } from "@/server/services/import";

type Node = {
  type: string;
  text?: string;
  attrs?: { level: number };
  marks?: { type: string }[];
  content?: Node[];
};

// Mirrors the editor config in src/components/editor/Editor.tsx.
const schema = getSchema([
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
  }),
]);

type Json = { type?: string; text?: string; content?: Json[] };

const nodeTypes = (node: Json): string[] => [
  node.type ?? "",
  ...(node.content ?? []).flatMap(nodeTypes),
];
const allText = (node: Json): string => node.text ?? (node.content ?? []).map(allText).join("");

const blocks = (doc: { content?: unknown }) => doc.content as Node[];
const sample = (name: string) => readFileSync(`samples/${name}`, "utf8");

describe("convertMarkdown", () => {
  it("keeps headings, lists, bold and italic (AC-7)", () => {
    const { content } = convertMarkdown(sample("notes.md"), "notes.md");
    const types = blocks(content).map((node) => node.type);
    expect(types).toContain("bulletList");
    expect(types).toContain("orderedList");
    const levels = blocks(content)
      .filter((node) => node.type === "heading")
      .map((node) => node.attrs?.level);
    expect(levels).toEqual([1, 2, 3, 3]);

    const paragraphNodes = blocks(content)[1].content as Node[];
    const marksOf = (text: string) => paragraphNodes.find((node) => node.text === text)?.marks;
    expect(marksOf("kickoff")).toEqual([{ type: "bold" }]);
    expect(marksOf("italic")).toEqual([{ type: "italic" }]);
    expect(marksOf("both")).toEqual([{ type: "bold" }, { type: "italic" }]);
  });

  it("nests sublists inside list items", () => {
    const { content } = convertMarkdown("- a\n  - b\n- c\n", "x.md");
    const item = (blocks(content)[0].content as Node[])[0];
    expect(item.content?.map((node) => node.type)).toEqual(["paragraph", "bulletList"]);
  });

  it("takes the title from the first heading, else the filename", () => {
    expect(convertMarkdown("Intro\n\n# **Plan** B\n", "file.md").title).toBe("Plan B");
    expect(convertMarkdown("Just text\n", "my-notes.md").title).toBe("my-notes");
  });

  it("falls back to a default title when nothing usable exists", () => {
    expect(convertMarkdown("", ".md").title).toBe("Untitled document");
  });

  it("truncates long titles to 200 characters", () => {
    expect(convertMarkdown(`# ${"a".repeat(300)}\n`, "x.md").title).toHaveLength(200);
  });

  it("drops raw HTML and unsupported nodes instead of emitting markup", () => {
    const { content } = convertMarkdown("<b>x</b>\n\n---\n\n> quoted\n", "x.md");
    expect(JSON.stringify(content)).not.toContain("blockquote");
    expect(blocks(content).every((node) => node.type === "paragraph")).toBe(true);
  });

  it("returns one empty paragraph for an empty file", () => {
    expect(convertMarkdown("  \n", "x.md").content).toEqual({
      type: "doc",
      content: [{ type: "paragraph" }],
    });
  });

  it("handles a UTF-8 BOM and CRLF line endings", () => {
    const { title, content } = convertMarkdown("﻿# Hello\r\n\r\nBody\r\n", "x.md");
    expect(title).toBe("Hello");
    expect(blocks(content)).toHaveLength(2);
  });
});

describe("editor schema", () => {
  it("accepts every converted sample without dropping anything", () => {
    const docs = [
      convertMarkdown(sample("notes.md"), "notes.md"),
      convertPlainText(sample("plain.txt"), "plain.txt"),
      convertMarkdown("", "empty.md"),
    ];
    for (const { content } of docs) {
      const node = ProseNode.fromJSON(schema, content);
      node.check();
      // The schema only adds default attrs; text and structure must survive unchanged.
      expect(node.textContent).toBe(allText(content));
      expect(nodeTypes(node.toJSON())).toEqual(nodeTypes(content));
    }
  });
});

describe("convertPlainText", () => {
  it("creates one paragraph per text block (AC-8)", () => {
    const { content } = convertPlainText(sample("plain.txt"), "plain.txt");
    expect(blocks(content)).toHaveLength(4);
    expect(blocks(content).every((node) => node.type === "paragraph")).toBe(true);
  });

  it("keeps single newlines as line breaks", () => {
    const { content } = convertPlainText("one\ntwo", "x.txt");
    const types = blocks(content)[0].content?.map((node) => node.type);
    expect(types).toEqual(["text", "hardBreak", "text"]);
  });

  it("uses the filename as the title and never interprets Markdown", () => {
    const result = convertPlainText("# not a heading\n\n**not bold**", "My notes.txt");
    expect(result.title).toBe("My notes");
    expect(blocks(result.content).every((node) => node.type === "paragraph")).toBe(true);
    expect(blocks(result.content)[1].content?.[0].marks).toBeUndefined();
  });
});

describe("convertUpload", () => {
  const upload = (body: BlobPart, name: string, type = "") => new File([body], name, { type });

  it("converts a .md file by extension, even with an empty MIME type", async () => {
    const result = await convertUpload(upload("# Title\n\nbody", "a.md"));
    expect(result.title).toBe("Title");
  });

  it("treats .MD and .txt case-insensitively and by the right converter", async () => {
    expect(
      (await convertUpload(upload("# x", "A.MD", "text/markdown"))).content.content?.[0].type,
    ).toBe("heading");
    expect(
      (await convertUpload(upload("# x", "a.txt", "text/plain"))).content.content?.[0].type,
    ).toBe("paragraph");
  });

  it("rejects other extensions with 415 (AC-9)", async () => {
    await expect(convertUpload(upload("x", "a.pdf", "application/pdf"))).rejects.toMatchObject({
      status: 415,
      message: "Only .md and .txt files can be imported",
    });
    await expect(convertUpload(upload("x", "noextension"))).rejects.toMatchObject({ status: 415 });
  });

  it("accepts application/octet-stream, which browsers send for unknown types", async () => {
    await expect(
      convertUpload(upload("# Hi", "a.md", "application/octet-stream")),
    ).resolves.toMatchObject({ title: "Hi" });
  });

  it("rejects a supported extension with a clearly different MIME type", async () => {
    await expect(convertUpload(upload("x", "a.txt", "image/png"))).rejects.toMatchObject({
      status: 415,
    });
  });

  it("rejects files over 1 MB with 413, and accepts exactly 1 MB (AC-9)", async () => {
    const tooBig = upload("a".repeat(IMPORT_MAX_BYTES + 1), "big.txt");
    await expect(convertUpload(tooBig)).rejects.toMatchObject({
      status: 413,
      message: "File is larger than 1 MB",
    });
    await expect(
      convertUpload(upload("a".repeat(IMPORT_MAX_BYTES), "ok.txt")),
    ).resolves.toBeDefined();
  });

  it("rejects empty files and binary content with 400", async () => {
    await expect(convertUpload(upload("", "a.txt"))).rejects.toMatchObject({ status: 400 });
    await expect(
      convertUpload(upload(new Uint8Array([0xff, 0xfe, 0x00]), "a.txt")),
    ).rejects.toMatchObject({ status: 400 });
    await expect(convertUpload(upload("ab\0cd", "a.md"))).rejects.toMatchObject({ status: 400 });
  });
});
