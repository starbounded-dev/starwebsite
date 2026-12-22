"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useState } from "react";

export type Ability = {
  /** The part of the sentence that selects it. */
  phrase: string;
  caption: string;
  docs: { label: string; href: string };
  image?: { src: string; alt: string };
  /** Highlighted code, shown when there is no image. */
  code?: string;
};

/** One sentence about the engine. Each underlined part changes the picture beside it. */
export function Abilities({ items }: { items: readonly Ability[] }) {
  const [selected, setSelected] = useState(0);
  const current = items[selected];
  return (
    <div className="wrap abilities">
      <h2 id="abilities-title">
        LuxEngine{" "}
        {items.map((item, index) => (
          <Fragment key={item.phrase}>
            {/* A real button can't wrap across lines like the words around it. */}
            <span
              role="button"
              tabIndex={0}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setSelected(index);
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                setSelected(index);
              }}
            >
              {item.phrase}
            </span>
            {index < items.length - 2 ? ", " : index === items.length - 2 ? " and " : "."}
          </Fragment>
        ))}
      </h2>
      <div className="ability-view">
        <div className="ability-frame">
          {items.map((item, index) => (
            <div key={item.phrase} data-on={index === selected || undefined} aria-hidden={index !== selected}>
              {item.image ? (
                <Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 900px) calc(100vw - 40px), 800px" />
              ) : (
                <div className="ability-code" dangerouslySetInnerHTML={{ __html: item.code ?? "" }} />
              )}
            </div>
          ))}
        </div>
        <p aria-live="polite">
          {current.caption} <Link href={current.docs.href}>{current.docs.label}</Link>
        </p>
      </div>
    </div>
  );
}
