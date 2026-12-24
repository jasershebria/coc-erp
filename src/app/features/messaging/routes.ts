import { Routes } from '@angular/router';
import { page } from '../../shared/kit';
import { Conversation } from './conversation';
import * as m from './messaging.pages';
import * as x from './extra.pages';

export const MESSAGING_ROUTES: Routes = [
  { ...page('', m.inbox), pathMatch: 'full' },
  page('sent', m.sent),
  page('compose', m.compose),
  page('message/:id', m.message),
  page('reply/:id', m.reply),
  page('approvals', m.approvals), page('approvals/new', x.requestApproval), page('approvals/:id/approve', x.approve), page('approvals/:id/reject', x.reject), page('conversations/new', x.startConversation),
  page('conversations', m.conversations),
  { path: 'conversations/:id', component: Conversation },
];
