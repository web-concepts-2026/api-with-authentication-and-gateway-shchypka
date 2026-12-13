const jwt = require('jsonwebtoken');

// Створює токен із payload (там уже є login, iat, exp)
function signToken(payload, secret) {
  return jwt.sign(payload, secret, { algorithm: 'HS256' });
}

// Перевіряє токен. Якщо все добре, повертає payload, інакше кидає помилку.
function verifyToken(token, secret, nowInSeconds) {
  return jwt.verify(token, secret, {
    algorithms: ['HS256'],
    clockTimestamp: nowInSeconds,
  });
}

module.exports = { signToken, verifyToken };