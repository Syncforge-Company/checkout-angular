import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { periodLabel, periodSuffix, planLabel } from '../../../../core/checkout/checkout.labels';
import { CheckoutSession } from '../../../../core/checkout/checkout.types';

/** O que está sendo pago: aplicação, plano, preço e o cliente. */
@Component({
  selector: 'app-order-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './order-summary.html',
})
export class OrderSummary {
  readonly session = input.required<CheckoutSession>();

  protected readonly plan = computed(() => planLabel(this.session().plan));
  protected readonly period = computed(() => periodLabel(this.session().period));
  protected readonly suffix = computed(() => periodSuffix(this.session().period));
}
