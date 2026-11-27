import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE, CheckoutService } from './checkout.service';

describe('CheckoutService', () => {
  let service: CheckoutService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CheckoutService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lê a sessão', () => {
    service.get('abc').subscribe();
    const req = http.expectOne(`${API_BASE}/abc`);
    expect(req.request.method).toBe('GET');
  });

  it('escolhe a forma de pagamento', () => {
    service.pay('abc', 'boleto').subscribe();
    const req = http.expectOne(`${API_BASE}/abc/pay`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ method: 'boleto' });
  });

  it('não deixa o id mudar o caminho', () => {
    service.get('../v1/x').subscribe();
    http.expectOne(`${API_BASE}/..%2Fv1%2Fx`);
  });
});
