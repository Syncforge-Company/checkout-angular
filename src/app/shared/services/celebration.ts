import { Injectable } from '@angular/core';
import confetti from 'canvas-confetti';

/** Cores da SyncForge mais verde e amarelo, para o confete não ficar todo azul. */
const COLORS = ['#2459f5', '#0a3499', '#77a7ff', '#10b981', '#fbbf24'];

/** A comemoração do pagamento confirmado: duas rajadas de confete, uma de cada lado. */
@Injectable({ providedIn: 'root' })
export class Celebration {
  fire(): void {
    const burst = {
      particleCount: 90,
      spread: 70,
      startVelocity: 55,
      ticks: 220,
      colors: COLORS,
      // quem desativou animações no sistema não vê confete
      disableForReducedMotion: true,
    };
    void confetti({ ...burst, angle: 60, origin: { x: 0, y: 0.75 } });
    void confetti({ ...burst, angle: 120, origin: { x: 1, y: 0.75 } });
  }
}
