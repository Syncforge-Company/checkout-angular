import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarClock, lucideCircleAlert } from '@ng-icons/lucide';
import { QRCodeComponent } from 'angularx-qrcode';

import { METHOD_INFO } from '../../../../core/checkout/checkout.labels';
import { CheckoutPayment, PaymentMethod } from '../../../../core/checkout/checkout.types';
import { CopyField } from '../../../../shared/components/copy-field/copy-field';
import { WaitingNotice } from '../waiting-notice/waiting-notice';

/** O QR do Pix: o de pagar uma vez, ou o de autorizar o Pix Automático. */
@Component({
  selector: 'app-pix-payment',
  imports: [CopyField, DatePipe, NgIcon, QRCodeComponent, WaitingNotice],
  viewProviders: [provideIcons({ lucideCalendarClock, lucideCircleAlert })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pix-payment.html',
})
export class PixPayment {
  readonly payment = input.required<CheckoutPayment>();
  /** Formas para onde o Pix Automático ainda pode trocar (Pix, boleto). */
  readonly alternatives = input<PaymentMethod[]>([]);
  readonly busy = input<PaymentMethod | null>(null);
  readonly error = input<string | null>(null);
  readonly switchTo = output<PaymentMethod>();

  protected readonly info = METHOD_INFO;
  protected readonly automatic = computed(() => this.payment().method === 'automatic');
}
