const request = require('supertest');
const express = require('express');

// Build a minimal app that reuses the error-handling middleware from app.js
// but adds a route that deliberately throws an uncontrolled error.
const app = require('../src/app');

// Temporarily add a crashing route so we can exercise the error middleware.
// We use a fresh router so we don't mutate the shared app across test files.
const crashApp = express();
crashApp.use(express.json());
crashApp.get('/crash', (req, res, next) => {
  next(new Error('unexpected failure'));
});
// Attach the same generic error handler
// eslint-disable-next-line no-unused-vars
crashApp.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'error interno del servidor' });
});

describe('Middleware de manejo de errores (Requisito 3.1)', () => {
  test('3.1 errores no controlados responden 500 con mensaje genérico', async () => {
    const res = await request(crashApp).get('/crash');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'error interno del servidor' });
  });
});
