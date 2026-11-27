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

/** Um código (Pix Copia e Cola, linha do boleto) numa caixa só, com o botão de copiar
 *  (só o ícone) dentro dela. */
@Component({
  selector: 'app-copy-field',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCheck, lucideCopy })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-copy-box
      class="flex items-center gap-1 rounded-xl border border-line bg-surface py-1 pr-1 pl-3 focus-within:border-brand"
    >
      <input
        readonly
        [value]="value()"
        [attr.aria-label]="label()"
        (focus)="selectAll($event)"
        class="min-w-0 flex-1 truncate bg-transparent py-1.5 font-mono text-sm text-slate-700 outline-none"
      />
      <button
        type="button"
        class="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
        [class.text-emerald-600]="copied()"
        [attr.aria-label]="
          copied() ? 'Copiado' : 'Copiar ' + label().charAt(0).toLowerCase() + label().slice(1)
        "
        [attr.title]="copied() ? 'Copiado' : 'Copiar'"
        (click)="copy()"
      >
        <ng-icon [name]="copied() ? 'lucideCheck' : 'lucideCopy'" size="18" aria-hidden="true" />
      </button>
    </div>
    <p class="sr-only" aria-live="polite">{{ copied() ? 'Copiado.' : '' }}</p>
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
