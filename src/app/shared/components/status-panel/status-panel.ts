import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideSearchX, lucideTriangleAlert } from '@ng-icons/lucide';

export type StatusTone = 'success' | 'warning' | 'error';

const TONES: Record<StatusTone, { icon: string; classes: string }> = {
  success: { icon: 'lucideCircleCheck', classes: 'bg-emerald-50 text-emerald-700' },
  warning: { icon: 'lucideTriangleAlert', classes: 'bg-amber-50 text-amber-700' },
  error: { icon: 'lucideSearchX', classes: 'bg-red-50 text-red-700' },
};

/** Cartão de um estado só: pago, expirado, não encontrado. O texto vem no conteúdo e
 *  os botões num elemento com o atributo actions. */
@Component({
  selector: 'app-status-panel',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCircleCheck, lucideSearchX, lucideTriangleAlert })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card mx-auto max-w-md p-8 text-center">
      <div
        class="mx-auto mb-4 flex size-14 items-center justify-center rounded-full"
        [class]="tone().classes"
      >
        <ng-icon [name]="tone().icon" size="28" aria-hidden="true" />
      </div>
      <h1 class="text-xl font-semibold text-navy">{{ title() }}</h1>
      <div class="mt-2 text-sm text-slate-600"><ng-content /></div>
      <div class="mt-6 flex flex-col gap-2 empty:hidden"><ng-content select="[actions]" /></div>
    </section>
  `,
})
export class StatusPanel {
  readonly kind = input.required<StatusTone>();
  readonly title = input.required<string>();
  protected readonly tone = computed(() => TONES[this.kind()]);
}
