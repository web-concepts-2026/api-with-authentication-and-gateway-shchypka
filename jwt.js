const jwt = require('jsonwebtoken');

function signToken(payload, secret) {
  return jwt.sign(payload, secret, { algorithm: 'HS256' });
}

function verifyToken(token, secret, nowInSeconds) {
  return jwt.verify(token, secret, {
    algorithms: ['HS256'],
    clockTimestamp: nowInSeconds,
  });
}

module.exports = { signToken, verifyToken };