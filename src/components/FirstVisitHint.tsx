import { useEffect, useState } from "react";
import { Compass, X } from "lucide-react";

const STORAGE_KEY = "laahu_onboarding_v1_seen";

interface FirstVisitHintProps {
  hidden?: boolean;
}

export function FirstVisitHint({ hidden = false }: FirstVisitHintProps) {
  const [visible, setVisible] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      return;
    }
    const coarse =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768);
    setIsMobileDevice(coarse);
    setVisible(true);
  }, []);

  if (!visible || hidden) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignora restrições de storage privado
    }
  };

  return (
    <div className="pointer-events-none absolute bottom-16 left-3 right-3 z-20 flex justify-center md:right-auto md:justify-start">
      <div
        role="note"
        aria-label="Dica rápida de navegação no 3D"
        className="laahu-panel animate-panel-in pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 shadow-xl"
      >
        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--laahu-accent-soft)] text-[var(--laahu-accent)]">
          <Compass className="h-3.5 w-3.5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--laahu-accent)]">
            Navegação 3D
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--laahu-text)]">
            {isMobileDevice
              ? "1 dedo gira · 2 dedos dão zoom e movem · Toque em uma estrutura para abrir a ficha."
              : "Arraste para girar · Scroll dá zoom · Clique duplo centraliza · Clique direito abre ações rápidas."}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg bg-[var(--laahu-accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--laahu-accent-contrast)] transition hover:bg-[var(--laahu-accent-hover)]"
            >
              Entendi
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar dica rápida"
          className="rounded-md p-1 text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
