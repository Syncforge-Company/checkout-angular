import { METHOD_INFO, periodLabel, periodSuffix, planLabel } from './checkout.labels';

describe('checkout.labels', () => {
  it('mostra o código do plano com a primeira letra maiúscula', () => {
    expect(planLabel('plus')).toBe('Plus');
    expect(planLabel('')).toBe('');
  });

  it('traduz o período', () => {
    expect(periodLabel('monthly')).toBe('Mensal');
    expect(periodLabel('yearly')).toBe('Anual');
    expect(periodSuffix('yearly')).toBe('/ano');
  });

  it('tem texto para as três formas', () => {
    expect(Object.keys(METHOD_INFO).sort()).toEqual(['automatic', 'boleto', 'pix']);
  });
});
