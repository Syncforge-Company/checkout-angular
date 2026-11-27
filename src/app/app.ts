import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLock } from '@ng-icons/lucide';
import { NgxSonnerToaster } from 'ngx-sonner';

import { Logo } from './shared/components/logo/logo';

/** A moldura da tela: cabeçalho com a logo, o conteúdo da rota e o rodapé. */
@Component({
  selector: 'app-root',
  imports: [Logo, NgIcon, NgxSonnerToaster, RouterOutlet],
  viewProviders: [provideIcons({ lucideLock })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
})
export class App {}
