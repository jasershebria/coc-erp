import { ElementRef, Signal, effect } from '@angular/core';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';

/**
 * Keeps an open popup attached to its trigger while any container scrolls, and closes it once the
 * trigger has scrolled out of sight. Call from a constructor.
 */
export function followScroll(open: Signal<boolean>, host: ElementRef<HTMLElement>, overlay: () => CdkConnectedOverlay | undefined, close: () => void) {
  effect((onCleanup) => {
    if (!open()) return;
    const move = () => {
      const box = host.nativeElement.getBoundingClientRect();
      const area = host.nativeElement.closest('main')?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight };
      if (box.bottom < area.top || box.top > area.bottom) return close();
      overlay()?.overlayRef?.updatePosition();
    };
    // Scroll events do not bubble, so listen in the capture phase to hear inner containers.
    document.addEventListener('scroll', move, { capture: true, passive: true });
    onCleanup(() => document.removeEventListener('scroll', move, { capture: true }));
  });
}
