import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { getDb } from './mongodb.js';
import { sendError } from './api-utils.js';

const expiry = '2h';

export function requireJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return process.env.JWT_SECRET;
}

export function signUserToken(user) {
  return jwt.sign(
    {
      sub: user.userId || user.roll || String(user._id),
      role: user.role,
      userId: user.userId,
      name: user.name
    },
    requireJwtSecret(),
    { expiresIn: expiry }
  );
}

export function getBearerToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

export async function getSession(req) {
  const token = getBearerToken(req);
  if (!token) return null;

  try {
    return jwt.verify(token, requireJwtSecret());
  } catch {
    return null;
  }
}

export async function requireRole(req, res, roles = ['student']) {
  const session = await getSession(req);
  if (!session) {
    sendError(res, 401, 'Unauthorized');
    return null;
  }

  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  if (!allowedRoles.includes(session.role)) {
    sendError(res, 401, 'Unauthorized');
    return null;
  }

  const db = await getDb();
  const query = session.userId
    ? { userId: session.userId, role: session.role }
    : { _id: new ObjectId(session.sub), role: session.role };
  const user = await db.collection('users').findOne(query);

  if (!user || user.status === 'inactive') {
    sendError(res, 401, 'Unauthorized');
    return null;
  }

  return { session, user, db };
}

export function assertOwnRoll(user, requestedRoll) {
  return !requestedRoll || requestedRoll === user.roll;
}
