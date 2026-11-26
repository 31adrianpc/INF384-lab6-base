const request = require('supertest');
const app = require('../src/app');
const repositorio = require('../src/data/repositorio');

describe('Errores sobre la app real', () => {
  afterEach(() => jest.restoreAllMocks());

  test('2.3 error no controlado → 500 genérico sin stack ni rutas', async () => {
    // Forzamos un error interno que incluye una ruta del servidor
    jest.spyOn(repositorio, 'listar').mockImplementation(() => {
      throw new Error('fallo en C:\\apps\\malla\\src\\data\\repositorio.js');
    });
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(app).post('/habilitados').send({ aprobados: ['1INF25'] });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'error interno del servidor' });
    expect(res.text).not.toMatch(/C:\\|\bat\s|stack/); // ni ruta ni stack trace
  });

  test('2.5 JSON malformado → 400', async () => {
    const res = await request(app)
      .post('/habilitados')
      .set('Content-Type', 'application/json')
      .send('{"aprobados": [');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'cuerpo JSON inválido' });
  });
});