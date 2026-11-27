import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Signal, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarClock, lucideX } from '@ng-icons/lucide';
import { QRCodeComponent } from 'angularx-qrcode';

import { CheckoutPayment } from '../../../../core/checkout/checkout.types';
import { CopyField } from '../../../../shared/components/copy-field/copy-field';

export interface PixDialogData {
  /** O pagamento ao vivo: se a sessão mudar enquanto o modal está aberto, ele acompanha. */
  payment: Signal<CheckoutPayment>;
}

/** Modal com o QR code e o Pix Copia e Cola (do Pix ou da autorização do Pix Automático). */
@Component({
  selector: 'app-pix-dialog',
  imports: [CopyField, DatePipe, NgIcon, QRCodeComponent],
  viewProviders: [provideIcons({ lucideCalendarClock, lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pix-dialog.html',
})
export class PixDialog {
  protected readonly ref = inject(DialogRef);
  protected readonly payment = inject<PixDialogData>(DIALOG_DATA).payment;
  protected readonly automatic = computed(() => this.payment().method === 'automatic');
}
