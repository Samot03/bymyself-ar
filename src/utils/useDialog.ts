// Keyboard behaviour shared by every dialog (WCAG 2.2: 2.1.1, 2.1.2, 2.4.3; NFR-15):
// focus moves into the dialog (to [data-autofocus] or the first control), Tab stays inside,
// Escape closes it with the safe action, and focus returns to where it was.
import { useEffect, useRef } from 'react';

const FOCAVEIS =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useDialog<T extends HTMLElement = HTMLDivElement>(onClose: () => void) {
  const ref = useRef<T>(null);
  const fechar = useRef(onClose);
  fechar.current = onClose;

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const dialogo = ref.current;
    if (!dialogo) return;
    const focaveis = () => [...dialogo.querySelectorAll<HTMLElement>(FOCAVEIS)];
    (dialogo.querySelector<HTMLElement>('[data-autofocus]') ?? focaveis()[0] ?? dialogo).focus();

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        fechar.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const lista = focaveis();
      if (lista.length === 0) {
        e.preventDefault();
        return;
      }
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      const ativo = document.activeElement;
      if (e.shiftKey && (ativo === primeiro || !dialogo.contains(ativo))) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (ativo === ultimo || !dialogo.contains(ativo))) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      if (anterior && document.contains(anterior)) anterior.focus();
    };
  }, []);

  return ref;
}
