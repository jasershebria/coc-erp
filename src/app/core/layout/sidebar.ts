import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { NAVIGATION, NavNode } from '../../navigation/navigation.config';
import { Icon } from '../../shared/components/icon';
import { TrPipe } from '../i18n';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, NgTemplateOutlet, Icon, TrPipe],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private readonly router = inject(Router);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly collapsed = input(false);
  readonly expandRequest = output<void>();
  readonly nav = NAVIGATION;
  protected readonly url = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => this.router.url), startWith(this.router.url)),
    { initialValue: this.router.url },
  );
  /** Accordion: only the branch ending at this key is open ('' = all closed). */
  private readonly open = signal('');

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.revealActive());
    this.revealActive();
  }

  private path() { return this.router.url.split(/[?#]/)[0]; }

  private node(key: string) {
    let node: NavNode | undefined;
    for (const i of key.split('.')) node = (node ? node.children : this.nav)?.[+i];
    return node;
  }

  /** Opens the branch holding the current page and closes the others. */
  private revealActive() {
    const target = this.path();
    // Some pages are listed twice in the menu: stay in the group the user clicked from.
    if (this.open() && this.node(this.open())?.children?.some((c) => c.path === target)) return;
    const find = (nodes: NavNode[], parent: string): string | null => {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.path === target) return parent;
        const hit = n.children && find(n.children, parent ? `${parent}.${i}` : `${i}`);
        if (hit !== undefined && hit !== null) return hit;
      }
      return null;
    };
    // Pages outside the menu (details, edit forms) keep the menu as it is.
    const hit = find(this.nav, '');
    if (hit !== null) this.open.set(hit);
  }

  protected isOpen(key: string) { return this.open() === key || this.open().startsWith(key + '.'); }
  protected toggle(key: string) {
    this.open.set(this.isOpen(key) ? key.split('.').slice(0, -1).join('.') : key);
  }
  protected isActive(n: NavNode) { return !!n.path && this.url().split(/[?#]/)[0] === n.path && !n.fragment; }
  protected containsActive(n: NavNode): boolean { return !!n.children?.some((c) => this.isActive(c) || this.containsActive(c)); }
  protected openFromRail(key: string) {
    this.open.set(key);
    this.expandRequest.emit();
    setTimeout(() => this.el.nativeElement.querySelector(`[data-key="${key}"]`)?.scrollIntoView({ block: 'start' }));
  }
}
