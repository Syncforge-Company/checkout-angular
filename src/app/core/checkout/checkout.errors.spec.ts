import { HttpErrorResponse } from '@angular/common/http';

import { errorMessage, isExpired, isNotFound } from './checkout.errors';

const httpError = (status: number, error: unknown = null) =>
  new HttpErrorResponse({ status, error });

describe('checkout.errors', () => {
  it('usa o texto do gateway nos erros da pessoa', () => {
    const err = httpError(400, { error: 'method_not_offered', message: 'Forma não oferecida.' });
    expect(errorMessage(err)).toBe('Forma não oferecida.');
  });

  it('troca o texto de invalid_transition, que fala da assinatura', () => {
    const err = httpError(409, {
      error: 'invalid_transition',
      message: 'A assinatura não permite.',
    });
    expect(errorMessage(err)).toContain('Volte à aplicação');
  });

  it('não mostra o texto de um erro do servidor', () => {
    expect(errorMessage(httpError(500, { error: 'internal', message: 'Erro interno.' }))).toContain(
      'do nosso lado',
    );
  });

  it('avisa quando não há conexão', () => {
    expect(errorMessage(httpError(0))).toContain('Sem conexão');
  });

  it('reconhece 404 e 410', () => {
    expect(isNotFound(httpError(404))).toBe(true);
    expect(isExpired(httpError(410))).toBe(true);
    expect(isNotFound(new Error('x'))).toBe(false);
  });
});

describe('checkout.errors com resposta fora do formato do gateway', () => {
  it('não mostra o texto técnico de um JSON inválido', () => {
    const err = new HttpErrorResponse({
      status: 200,
      error: new SyntaxError(`Unexpected token '<', "<!doctype "... is not valid JSON`),
    });
    expect(errorMessage(err)).not.toContain('Unexpected token');
  });
});
