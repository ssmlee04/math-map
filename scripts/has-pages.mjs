// `page <kind>` inside `@[...]` or `attribute [...]`, alone or among other attributes.
const PAGE_ATTRIBUTE = /(?:@|\battribute\s*)\[[^\]]*\bpage\s+(?:definition|lemma|theorem|start)\b/;

/** Does this Lean source tag a page? Line comments are ignored; `/--` opens a doc comment instead. */
export function hasPages(source) {
  return PAGE_ATTRIBUTE.test(source.replace(/(?<!\/)--.*$/gm, ""));
}
