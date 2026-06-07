const allowedProductionOrigins = [
  process.env.STUDENT_PORTAL_ORIGIN,
  process.env.PARENT_PORTAL_ORIGIN
].filter(Boolean);

export function setCors(req, res) {
  const requestOrigin = req.headers.origin;
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const origin = isDevelopment
    ? '*'
    : allowedProductionOrigins.includes(requestOrigin)
      ? requestOrigin
      : allowedProductionOrigins[0] || 'null';

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function handleOptions(req, res) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export function sendData(res, payload, status = 200) {
  return res.status(status).json(payload);
}

export function sendError(res, status, message) {
  return res.status(status).json({ message });
}

export function methodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed.join(', '));
  return sendError(res, 405, 'Method not allowed');
}

export function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export function wrapHandler(handler) {
  return async function wrappedHandler(req, res) {
    setCors(req, res);
    if (handleOptions(req, res)) return;

    try {
      await handler(req, res);
    } catch (error) {
      console.error(error);
      sendError(res, 500, 'Server error');
    }
  };
}

export function publicUser(user) {
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    userId: user.userId,
    roll: user.roll,
    branch: user.branch,
    sem: user.sem,
    status: user.status
  };
}

export function toDateOnly(value = new Date()) {
  return new Date(value).toISOString().slice(0, 10);
}
