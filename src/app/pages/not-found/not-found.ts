import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StatusPanel } from '../../shared/components/status-panel/status-panel';

/** Qualquer endereço que não seja /c/<id>. */
@Component({
  selector: 'app-not-found',
  imports: [StatusPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-status-panel kind="error" title="Link de pagamento inválido">
      Para pagar, use o link que a aplicação abriu para você.
    </app-status-panel>
  `,
})
export class NotFound {}
