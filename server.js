const path = require('node:path');
const fastify = require('fastify')({ logger: true });
const { signToken, verifyToken } = require('./jwt');

const { AUTH_LOGIN, AUTH_PASSWORD, JWT_SECRET, API_BASE_URL } = process.env;

fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, 'public'),
});

// Публічний маршрут: логін
fastify.post('/auth', async (request, reply) => {
  const { login, password } = request.body || {};

  if (login !== AUTH_LOGIN || password !== AUTH_PASSWORD) {
    return reply.code(401).send({ error: 'Invalid credentials' });
  }

  const now = Math.floor(Date.now() / 1000);
  const token = signToken({ login, iat: now, exp: now + 15 * 60 }, JWT_SECRET);
  return { token };
});

// Усе, що починається з /api, захищене токеном
fastify.register(
  async (api) => {
    // Хук: виконується перед КОЖНИМ маршрутом /api/*
    api.addHook('onRequest', async (request, reply) => {
      const header = request.headers.authorization;

      if (!header || !header.startsWith('Bearer ')) {
        return reply.code(401).send({ error: 'Missing or invalid Authorization header' });
      }

      const token = header.slice('Bearer '.length);
      try {
        request.user = verifyToken(token, JWT_SECRET, Math.floor(Date.now() / 1000));
      } catch (err) {
        return reply.code(401).send({ error: 'Invalid or expired token' });
      }
    });

    // Шлюз: GET /api/products?page=1&limit=3
    api.get('/products', async (request, reply) => {
      const query = new URLSearchParams(request.query).toString();

      try {
        const response = await fetch(`${API_BASE_URL}/api/products?${query}`);
        if (!response.ok) {
          return reply.code(502).send({ error: 'External API error' });
        }
        return await response.json();
      } catch (err) {
        return reply.code(502).send({ error: 'External API unavailable' });
      }
    });
  },
  { prefix: '/api' }
);

fastify.listen({ port: 3000 }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
});