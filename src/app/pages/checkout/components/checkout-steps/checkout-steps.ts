import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

/** As etapas do pagamento, na ordem em que a pessoa passa por elas. */
export const CHECKOUT_STEPS = ['Forma de pagamento', 'Pagamento', 'Confirmação'] as const;

/** Indicador de etapas no topo do cartão: as feitas com ✓, a atual em destaque. */
@Component({
  selector: 'app-checkout-steps',
  imports: [NgIcon],
  viewProviders: [provideIcons({ lucideCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout-steps.html',
})
export class CheckoutSteps {
  /** A etapa atual, a partir de 0. */
  readonly current = input.required<number>();
  protected readonly steps = CHECKOUT_STEPS;
}
