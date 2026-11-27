import { Clipboard } from '@angular/cdk/clipboard';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyField } from './copy-field';

describe('CopyField', () => {
  let fixture: ComponentFixture<CopyField>;
  let copy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    copy = vi.fn(() => true);
    TestBed.configureTestingModule({ providers: [{ provide: Clipboard, useValue: { copy } }] });
    fixture = TestBed.createComponent(CopyField);
    fixture.componentRef.setInput('value', '000201PIX');
    fixture.componentRef.setInput('label', 'Código Pix');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  const el = () => fixture.nativeElement as HTMLElement;

  it('mostra o código e o botão de copiar na mesma caixa, só com o ícone', () => {
    const box = el().querySelector('[data-copy-box]')!;
    const button = box.querySelector('button')!;
    expect(box.querySelector('input')!.value).toBe('000201PIX');
    expect(button.getAttribute('aria-label')).toBe('Copiar código Pix');
    expect(button.textContent!.trim()).toBe('');
  });

  it('copia ao clicar e troca o ícone por um ✓', async () => {
    el().querySelector('button')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(copy).toHaveBeenCalledWith('000201PIX');
    expect(el().querySelector('button')!.getAttribute('aria-label')).toBe('Copiado');
  });
});
