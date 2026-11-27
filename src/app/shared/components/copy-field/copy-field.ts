import { Clipboard } from '@angular/cdk/clipboard';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCopy } from '@ng-icons/lucide';

/** Um código (Pix Copia e Cola, linha do boleto) com o botão de copiar. */
@Component({
  selector: 'app-copy-field',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCheck, lucideCopy })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-stretch gap-2">
      <input
        readonly
        [value]="value()"
        [attr.aria-label]="label()"
        (focus)="selectAll($event)"
        class="min-w-0 flex-1 truncate rounded-xl border border-line bg-surface px-3 py-2.5 font-mono text-sm text-slate-700 focus-visible:outline-2 focus-visible:outline-brand"
      />
      <button type="button" class="btn-secondary shrink-0" (click)="copy()">
        <ng-icon [name]="copied() ? 'lucideCheck' : 'lucideCopy'" size="18" aria-hidden="true" />
        {{ copied() ? 'Copiado' : 'Copiar' }}
      </button>
    </div>
    <p class="sr-only" aria-live="polite">{{ copied() ? label() + ' copiado.' : '' }}</p>
  `,
})
export class CopyField {
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  protected readonly copied = signal(false);

  private readonly clipboard = inject(Clipboard);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected copy(): void {
    if (!this.clipboard.copy(this.value())) {
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 2500);
  }

  protected selectAll(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }
}
