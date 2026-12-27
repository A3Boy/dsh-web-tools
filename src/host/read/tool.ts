/**
 * web_read — DSH tool registration.
 *
 * Registers the `web_read` tool on `ctx.tools`. Uses deterministic BM25 passage
 * ranking against a `focus` query so only relevant excerpts and a section outline
 * enter context, instead of pouring entire long pages into the prompt.
 *
 * @module
 */
import type { Context } from "@deepseek-ai/cordis";
import type { ToolRunContext } from "@deepseek-ai/dsh-tools";
import { HarnessError } from "@deepseek-ai/dsh-llm";

const dshToolsMod = (await import("@deepseek-ai/dsh-tools").catch(() => null)) as
  | typeof import("@deepseek-ai/dsh-tools")
  | null;
const defineTool = dshToolsMod?.defineTool;
import { UnknownSectionError, PageChangedError, readPage, type ReadPageResult } from "./pipeline.ts";
import { renderWebRead, renderWebReadBatch } from "./render.ts";
import { cleanDocumentMarkdown } from "./preprocess.ts";
import { fetchWithSmartRewrite, readPagesBatch, type BatchPageEntry } from "./batch.ts";
import type { FetchPage, FetchedPage } from "../fetch-page.ts";
import type { WebToolsContext } from "../context-types.ts";

export { type FetchPage, type FetchedPage };

/** Stable machine-routable error codes for web_read failures. */
export type WebReadErrorCode =
  | "WEB_READ_INVALID_URL"
  | "WEB_READ_UNKNOWN_SECTION"
  | "WEB_READ_FETCH_FAILED"
  | "WEB_READ_PAGE_CHANGED";

/**
 * Domain-specific error class for web_read failures.
 * Extends HarnessError for canonical error taxonomy across the harness.
 */
export class WebReadError extends HarnessError {
  constructor(message: string, code: WebReadErrorCode, options?: ErrorOptions) {
    super(message, code, options);
    this.name = "WebReadError";
  }
}

/** ValueSchemaSpec for outline items in PTC and structured tool outputs. */
const outlineEntrySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    id: { type: "string", required: true },
    heading: { type: "string", required: true },
    level: { type: "number", required: true },
    chars: { type: "number", required: true },
  },
} as const;

/** ValueSchemaSpec for selected passages. */
const passageSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    sectionId: { type: "string", required: true },
    heading: { type: "string", required: true },
    text: { type: "string", required: true },
    score: { type: "number", required: true },
  },
} as const;

/** ValueSchemaSpec for requested section metadata. */
const sectionSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    id: { type: "string", required: true },
    heading: { type: "string", required: true },
  },
} as const;

/** Canonical output schema for web_read results. */
export const webReadOutputSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    url: { type: "string", required: true },
    finalUrl: { type: "string" },
    title: { type: "string" },
    outline: {
      type: "array",
      required: true,
      items: outlineEntrySchema,
    },
    outlineTotal: { type: "number", required: true },
    passages: {
      type: "array",
      required: true,
      items: passageSchema,
    },
    focusMatched: { type: "boolean", required: true },
    focusConfidence: { type: "string", enum: ["strong", "weak", "none"] },
    truncated: { type: "boolean", required: true },
    fetchTruncated: { type: "boolean", required: true },
    totalChars: { type: "number", required: true },
    returnedChars: { type: "number", required: true },
    backend: { type: "string" },
    section: sectionSchema,
    contentId: { type: "string", required: true },
  },
} as const;

export interface WebReadArgs {
  url: string;
  urls?: string[];
  focus?: string;
  maxChars?: number;
  section?: string;
  contentId?: string;
}

export interface WebReadExecutionResult extends ReadPageResult {
  url: string;
  finalUrl?: string;
  fetchTruncated: boolean;
  backend?: string;
  batchPages?: BatchPageEntry[];
}

/**
 * Register the `web_read` tool with DSH runtime.
 * Performs runtime feature detection: if `ctx.tools.register` or `defineTool` is
 * not present on older host versions, logs a warning and returns undefined without crashing.
 */
export function registerWebRead(ctx: WebToolsContext | Context, fetchPage: FetchPage): (() => void) | undefined {
  let toolsService: { register?: (def: unknown) => () => void } | undefined;
  try {
    toolsService = typeof (ctx as { get?: unknown }).get === "function"
      ? ((ctx as { get: (name: string) => unknown }).get("tools") as { register?: (def: unknown) => () => void } | undefined)
      : (ctx as { tools?: { register?: (def: unknown) => () => void } }).tools;
  } catch {
    toolsService = undefined;
  }
  if (typeof toolsService?.register !== "function" || typeof defineTool !== "function") {
    const logger = (ctx as { logger?: { warn?: (msg: string) => void } }).logger ?? console;
    logger.warn?.("tools.register or defineTool not available on host; skipping web_read tool registration");
    return undefined;
  }

  const toolDef = defineTool({
    name: "web_read",
    description:
      "Read a web page focused on a question. Returns only the passages most relevant to `focus` plus an outline of the page, " +
      "instead of the whole page. Prefer this over web_fetch for long pages or when you need one specific fact. " +
      "Pass `section` (an id from a previous outline) to read one section in full.",
    parameters: {
      url: { type: "string", required: true, description: "Page URL (http/https)." },
      urls: {
        type: "array",
        items: { type: "string" },
        description: "Optional additional URLs (up to 4 more) to read and compare concurrently alongside `url`.",
      },
      focus: { type: "string", description: "What you want to know; used to pick passages. Omit to read from the start." },
      maxChars: { type: "number", description: "Output budget in characters (500–20000, default 6000; 8000 for batch)." },
      section: { type: "string", description: 'Section id from a previous outline, e.g. "s3" (single URL only).' },
      contentId: { type: "string", description: "Optional content identifier from a previous call to ensure section continuity." },
    },
    output: {
      schema: webReadOutputSchema,
      render: (args, value) => [
        {
          type: "text",
          text: Array.isArray((value as WebReadExecutionResult).batchPages) && (value as WebReadExecutionResult).batchPages!.length > 0
            ? renderWebReadBatch({
                focus: args.focus,
                pages: (value as WebReadExecutionResult).batchPages!,
              })
            : renderWebRead({
                url: args.url,
                finalUrl: value.finalUrl,
                focus: args.focus,
                result: value as unknown as ReadPageResult,
                fetchTruncated: value.fetchTruncated,
                backend: value.backend,
              }),
        },
      ],
    },
    async execute(args, exec: ToolRunContext): Promise<WebReadExecutionResult> {
      if (!/^https?:\/\//i.test(args.url)) {
        throw new WebReadError("web_read: url must start with http:// or https://", "WEB_READ_INVALID_URL");
      }

      const extraUrls = Array.isArray(args.urls)
        ? args.urls.filter((u): u is string => typeof u === "string" && u.trim().length > 0)
        : [];
      if (extraUrls.length > 0) {
        if (args.section) {
          throw new WebReadError("web_read: section cannot be combined with batch urls", "WEB_READ_INVALID_URL");
        }
        let batch;
        try {
          batch = await readPagesBatch([args.url, ...extraUrls], fetchPage, exec.signal, {
            focus: args.focus,
            maxChars: args.maxChars,
          });
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : String(err);
          throw new WebReadError(message, "WEB_READ_INVALID_URL", { cause: err });
        }
        const firstOk = batch.pages.find((p): p is Extract<BatchPageEntry, { ok: true }> => p.ok);
        if (!firstOk) {
          const firstErr = batch.pages.find((p): p is Extract<BatchPageEntry, { ok: false }> => !p.ok);
          throw new WebReadError(
            `web_read: fetch failed: ${firstErr?.error ?? "all URLs failed"}`,
            "WEB_READ_FETCH_FAILED",
          );
        }
        return {
          ...firstOk.result,
          url: args.url,
          finalUrl: firstOk.finalUrl,
          fetchTruncated: firstOk.fetchTruncated,
          backend: firstOk.backend,
          batchPages: batch.pages,
        };
      }

      let page: FetchedPage;
      try {
        page = await fetchWithSmartRewrite(args.url, fetchPage, exec.signal);
      } catch (err: unknown) {
        if (err instanceof WebReadError) throw err;
        if (err instanceof Error && (err.name === "AbortError" || exec.signal.aborted)) {
          throw err;
        }
        const message = err instanceof Error ? err.message : String(err);
        throw new WebReadError(`web_read: fetch failed: ${message}`, "WEB_READ_FETCH_FAILED", { cause: err });
      }

      try {
        const cleaned = cleanDocumentMarkdown(page.content);
        const result = readPage(cleaned || page.content, {
          focus: args.focus,
          maxChars: args.maxChars,
          section: args.section,
          contentId: args.contentId,
        });

        return {
          ...result,
          url: args.url,
          finalUrl: page.finalUrl,
          fetchTruncated: page.truncated ?? false,
          backend: page.backend,
        };
      } catch (err: unknown) {
        if (err instanceof WebReadError) throw err;
        if (err instanceof PageChangedError) {
          throw new WebReadError(`web_read: ${err.message}`, "WEB_READ_PAGE_CHANGED", { cause: err });
        }
        if (err instanceof UnknownSectionError) {
          throw new WebReadError(err.message, "WEB_READ_UNKNOWN_SECTION", { cause: err });
        }
        throw err;
      }
    },
  });

  return toolsService.register(toolDef);
}
