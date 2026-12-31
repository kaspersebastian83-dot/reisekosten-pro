import { useLayoutEffect, useRef } from "react";
import { AlertTriangle, Check, Undo2 } from "lucide-react";

const LEISTEN = ".modal-actions, .receipt-capture > footer, .kasse-formular footer, .kasse-fuss, .quick-bar, .sticky-save";
const ABSTAND = 10;

/** Kurze Meldung unten. Liegt dort eine Knopfleiste, steht sie darüber statt darauf. */
export function Toast({ text, fehler, undo }: { text: string; fehler: boolean; undo?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const platz = () => {
      const el = box.current; if (!el) return;
      el.style.bottom = "";
      const leisten = [...document.querySelectorAll(LEISTEN)].map((leiste) => leiste.getBoundingClientRect())
        .filter((r) => r.height && r.top < innerHeight && r.bottom > 0).sort((a, b) => b.top - a.top);
      for (const leiste of leisten) {
        const r = el.getBoundingClientRect();
        if (r.top < leiste.bottom && r.bottom > leiste.top && r.left < leiste.right && r.right > leiste.left)
          el.style.bottom = `${Math.min(innerHeight - leiste.top + ABSTAND, innerHeight - el.offsetHeight - ABSTAND)}px`;
      }
    };
    platz();
    // Fenster gehen auf und zu und der Inhalt rollt, während die Meldung steht.
    const takt = setInterval(platz, 100);
    return () => clearInterval(takt);
  }, [text]);
  return <div ref={box} className={fehler ? "toast fehler" : "toast"} role={fehler ? "alert" : undefined}>
    {fehler ? <AlertTriangle size={18} /> : <Check size={18} />}
    <span>{text}</span>
    {undo && <button onClick={undo}><Undo2 size={15} /> Rückgängig</button>}
  </div>;
}
