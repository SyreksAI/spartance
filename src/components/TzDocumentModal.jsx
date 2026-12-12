import { useEffect, useId, useMemo, useRef } from "react";
import { createPortal } from "react-dom";

function parseInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function DocBlocks({ lines }) {
  const blocks = useMemo(() => {
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.startsWith("|")) {
        const tableRows = [];
        while (i < lines.length && lines[i].startsWith("|")) {
          const cells = lines[i]
            .split("|")
            .map((c) => c.trim())
            .filter((c, idx, arr) => !(idx === 0 && c === "") && !(idx === arr.length - 1 && c === ""));
          if (!cells.every((c) => /^[-:]+$/.test(c))) {
            tableRows.push(cells);
          }
          i += 1;
        }
        if (tableRows.length) out.push({ type: "table", rows: tableRows });
        continue;
      }
      out.push({ type: "line", line });
      i += 1;
    }
    return out;
  }, [lines]);

  return blocks.map((block, key) => {
    if (block.type === "table") {
      const [head, ...body] = block.rows;
      return (
        <div key={key} className="tz-doc__table-wrap">
          <table className="tz-doc__table">
            {head ? (
              <thead>
                <tr>
                  {head.map((cell, ci) => (
                    <th key={ci}>{parseInline(cell)}</th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {body.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{parseInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    const line = block.line;
    if (line.startsWith("# ")) {
      return (
        <h2 key={key} className="tz-doc__h1">
          {parseInline(line.slice(2))}
        </h2>
      );
    }
    if (line.startsWith("## ")) {
      return (
        <h3 key={key} className="tz-doc__h2">
          {parseInline(line.slice(3))}
        </h3>
      );
    }
    if (line.startsWith("### ")) {
      return (
        <h4 key={key} className="tz-doc__h3">
          {parseInline(line.slice(4))}
        </h4>
      );
    }
    if (line.trim() === "") {
      return <div key={key} className="tz-doc__gap" aria-hidden="true" />;
    }
    if (line.startsWith("- ")) {
      return (
        <p key={key} className="tz-doc__li">
          {parseInline(line.slice(2))}
        </p>
      );
    }
    if (/^\d+\.\s/.test(line)) {
      return (
        <p key={key} className="tz-doc__li tz-doc__li--num">
          {parseInline(line)}
        </p>
      );
    }
    if (line.startsWith("**Итого:**")) {
      return (
        <p key={key} className="tz-doc__total">
          {parseInline(line)}
        </p>
      );
    }
    return (
      <p key={key} className="tz-doc__p">
        {parseInline(line)}
      </p>
    );
  });
}

export default function TzDocumentModal({ open, title, markdown, onClose }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const lines = (markdown || "").split("\n");

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const modal = (
    <div className="tz-modal" data-tz-modal-open="true">
      <button type="button" className="tz-modal__backdrop" tabIndex={-1} aria-label="Закрыть" onClick={onClose} />
      <div
        ref={panelRef}
        className="tz-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="tz-modal__head">
          <div className="tz-modal__head-copy">
            <p className="tz-modal__kicker">Черновик ТЗ · GigaChat</p>
            <h2 id={titleId} className="tz-modal__title">
              {title}
            </h2>
          </div>
          <button type="button" className="tz-modal__close" onClick={onClose} aria-label="Закрыть">
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="tz-modal__body">
          <article className="tz-doc">
            <DocBlocks lines={lines} />
          </article>
        </div>

        <footer className="tz-modal__foot">
          <span className="tz-modal__disclaimer">Демо для согласования с ЛПР · не является договором</span>
        </footer>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}