import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeader } from '../../shared/components/ui';
import { Icon } from '../../shared/components/icon';
import { L, TrPipe } from '../../core/i18n';
import { moduleTrail } from '../../shared/kit';
import { threads } from './messaging.pages';

@Component({
  selector: 'app-conversation',
  imports: [FormsModule, PageHeader, Icon, TrPipe],
  template: `
    <div class="stack">
      <app-page-header [heading]="thread().name" [crumbs]="crumbs()" [actions]="[{ label: ['العودة للمحادثات', 'Back'], link: '/messaging/conversations' }]" />
      <section class="card">
        <ol class="card-body">
          @for (m of messages(); track $index) { <li [class.mine]="m.mine"><p>{{ m.text | tr }}</p><small class="num">{{ m.time }}</small></li> }
        </ol>
        <form class="compose" (submit)="$event.preventDefault(); send()">
          <input class="control" name="reply" autocomplete="off" [ngModel]="draft()" (ngModelChange)="draft.set($event)" [placeholder]="['اكتب رسالتك...', 'Write a message...'] | tr" />
          <button type="submit" class="btn primary"><app-icon name="send" />{{ ['إرسال', 'Send'] | tr }}</button>
        </form>
      </section>
    </div>
  `,
  styles: `
    ol { list-style: none; margin: 0; display: flex; flex-direction: column; gap: 12px; min-height: 260px; }
    li { align-self: flex-start; max-width: min(520px, 85%); padding: 10px 14px; border-radius: 14px; background: var(--surface-2); border: 1px solid var(--border); }
    li.mine { align-self: flex-end; background: var(--primary-soft); }
    p { margin: 0 0 4px; } small { color: var(--muted); }
    .compose { display: flex; gap: 10px; padding: 14px 18px; border-top: 1px solid var(--border); } .compose input { flex: 1; }
  `,
})
export class Conversation {
  readonly id = input<string>();
  protected readonly thread = computed(() => threads().find((t) => String(t.id) === this.id()) ?? threads()[0]);
  protected readonly crumbs = computed(() => moduleTrail('الرسائل', 'Messages', '/messaging')({ label: this.thread().name }));
  protected readonly draft = signal('');
  protected readonly messages = linkedSignal(() => [
    { text: ['السلام عليكم، هل تمت مراجعة قيد الاشتراكات؟', 'Hello, has the membership entry been reviewed?'] as L, mine: false, time: '10:12' },
    { text: ['وعليكم السلام، جاري المراجعة الآن.', 'Hi, reviewing it now.'] as L, mine: true, time: '10:20' },
    { text: ['تمام، في انتظار الاعتماد قبل نهاية اليوم.', 'Great, waiting for approval before end of day.'] as L, mine: false, time: '10:24' },
  ]);
  protected send() {
    const text = this.draft().trim();
    if (!text) return;
    this.messages.update((m) => [...m, { text: [text, text] as L, mine: true, time: new Date().toTimeString().slice(0, 5) }]);
    this.draft.set('');
  }
}
