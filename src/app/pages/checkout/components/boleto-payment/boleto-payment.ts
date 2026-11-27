import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarClock, lucideFileText } from '@ng-icons/lucide';

import { CheckoutPayment } from '../../../../core/checkout/checkout.types';
import { CopyField } from '../../../../shared/components/copy-field/copy-field';
import { WaitingNotice } from '../waiting-notice/waiting-notice';

/** O boleto: linha digitável, o PDF e o vencimento. */
@Component({
  selector: 'app-boleto-payment',
  imports: [CopyField, DatePipe, NgIcon, WaitingNotice],
  viewProviders: [provideIcons({ lucideCalendarClock, lucideFileText })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './boleto-payment.html',
})
export class BoletoPayment {
  readonly payment = input.required<CheckoutPayment>();
}
