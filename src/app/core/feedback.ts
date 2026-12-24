import { Injectable, signal } from '@angular/core';
import { L } from './i18n';

export interface ConfirmRequest { title: L; message: L; danger?: boolean; accept: () => void; }

/** Local confirm dialog + toast. Nothing here talks to a server. */
@Injectable({ providedIn: 'root' })
export class Feedback {
  readonly confirmRequest = signal<ConfirmRequest | null>(null);
  readonly toastMessage = signal<L | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  confirm(req: ConfirmRequest) { this.confirmRequest.set(req); }
  close(accepted: boolean) {
    const req = this.confirmRequest();
    this.confirmRequest.set(null);
    if (accepted) req?.accept();
  }
  toast(msg: L) {
    clearTimeout(this.timer);
    this.toastMessage.set(msg);
    this.timer = setTimeout(() => this.toastMessage.set(null), 3200);
  }
  demo() { this.toast(['نموذج واجهة: لا يتم تنفيذ هذا الإجراء على الخادم', 'UI prototype: nothing is sent to a server']); }
}
