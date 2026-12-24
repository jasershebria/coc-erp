import { Component, inject } from '@angular/core';
import { Dir } from '@angular/cdk/bidi';
import { RouterOutlet } from '@angular/router';
import { Ui } from './core/i18n';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Dir],
  template: `<div [dir]="ui.dir()"><router-outlet /></div>`,
})
export class App {
  protected readonly ui = inject(Ui);
}
