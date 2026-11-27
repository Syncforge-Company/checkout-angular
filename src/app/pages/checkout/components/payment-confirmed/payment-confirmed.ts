import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { SuccessCheck } from '../success-check/success-check';

/** A tela do pagamento confirmado: um cartão só, no centro da tela, com o ✓ se formando, a
 *  contagem para voltar e o botão de voltar já. */
@Component({
  selector: 'app-payment-confirmed',
  imports: [SuccessCheck],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // m-auto num pai flex: centralizado na horizontal e na vertical
  host: { class: 'm-auto block w-full max-w-md' },
  template: `
    <section class="card px-8 py-10 text-center">
      <app-success-check class="mb-5" />
      <h1 class="text-2xl font-semibold text-navy">
        {{ automatic() ? 'Pix Automático autorizado' : 'Pagamento confirmado' }}
      </h1>
      <p class="mt-2 text-sm text-slate-600">Tudo certo com a sua assinatura de {{ appName() }}.</p>
      <p class="mt-1 text-sm text-slate-600" aria-live="polite">Voltando em {{ countdown() }} s…</p>
      <button type="button" class="btn-primary mt-8 w-full" (click)="back.emit()">
        Voltar para {{ appName() }}
      </button>
    </section>
  `,
})
export class PaymentConfirmed {
  readonly appName = input.required<string>();
  /** true quando o que confirmou foi a autorização do Pix Automático. */
  readonly automatic = input(false);
  readonly countdown = input.required<number>();
  readonly back = output<void>();
}
