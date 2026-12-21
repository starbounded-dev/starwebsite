"use client";

import { useEffect } from "react";

/** Adds a copy button to each code block in the rendered Markdown. */
export function CodeCopy() {
  useEffect(() => {
    const buttons = [...document.querySelectorAll<HTMLElement>("[data-code]")].map((block) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Copy";
      let timer: ReturnType<typeof setTimeout>;
      button.addEventListener("click", async () => {
        clearTimeout(timer);
        const code = block.querySelector("code");
        try {
          await navigator.clipboard.writeText(code?.textContent ?? "");
          button.textContent = "Copied";
        } catch {
          if (code) window.getSelection()?.selectAllChildren(code);
          button.textContent = "Selected";
        }
        timer = setTimeout(() => (button.textContent = "Copy"), 2000);
      });
      block.append(button);
      return button;
    });
    return () => buttons.forEach((button) => button.remove());
  }, []);
  return null;
}
