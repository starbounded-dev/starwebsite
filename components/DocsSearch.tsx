"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import type { DocsSection } from "@/lib/docs";
import { docsHref } from "@/lib/docs-nav";
import { searchDocs } from "@/lib/docs-search";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

export function DocsSearch() {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [sections, setSections] = useState<DocsSection[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      const typing = (event.target as HTMLElement).closest?.("input, textarea, [contenteditable]");
      if ((event.key === "k" && (event.ctrlKey || event.metaKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open || sections) return;
    let live = true;
    fetch("/docs/search.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data) => live && (setSections(data), setFailed(false)))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [open, sections]);

  const hits = sections ? searchDocs(sections, query) : [];
  const hrefOf = (hit: DocsSection) => docsHref(hit.page) + (hit.id ? `#${hit.id}` : "");

  function go(hit: DocsSection) {
    setOpen(false);
    router.push(hrefOf(hit));
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (hits.length) setSelected((i) => (i + (event.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length);
    } else if (event.key === "Enter" && hits[selected]) {
      event.preventDefault();
      go(hits[selected]);
    }
  }

  const status = failed
    ? "Search couldn’t load. Check your connection and open it again."
    : query && sections && hits.length === 0
      ? `Nothing in the docs matches “${query}”.`
      : null;

  return (
    <>
      <button type="button" className="search-open touch-target" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <span>Search docs</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="search-dialog top-[min(14svh,120px)]" data-product="lux">
          <DialogTitle className="sr-only">Search the LuxEngine docs</DialogTitle>
          <DialogDescription className="sr-only">Type to search. Use the up and down arrows to pick a result and Enter to open it.</DialogDescription>
          <input
            type="search"
            role="combobox"
            aria-label="Search docs"
            aria-expanded={hits.length > 0}
            aria-controls={`${id}-list`}
            aria-activedescendant={hits[selected] ? `${id}-${selected}` : undefined}
            aria-autocomplete="list"
            placeholder="Search docs"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={onKeyDown}
          />
          <ul id={`${id}-list`} role="listbox" aria-label="Results">
            {hits.map((hit, index) => (
              <li
                key={`${hit.page}#${hit.id}`}
                id={`${id}-${index}`}
                role="option"
                aria-selected={index === selected}
                onPointerMove={() => setSelected(index)}
                onClick={() => go(hit)}
              >
                <strong>{hit.heading}</strong>
                {hit.heading !== hit.title ? <span>{hit.title}</span> : null}
                <p>{hit.snippet}</p>
              </li>
            ))}
          </ul>
          <p className="search-status" role="status">{status}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
