import bcrypt from 'bcryptjs';
import { getDb } from '../../lib/mongodb.js';
import { methodNotAllowed, parseBody, publicUser, sendData, sendError, wrapHandler } from '../../lib/api-utils.js';
import { signUserToken } from '../../lib/auth.js';

export default wrapHandler(async function login(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const { identifier, password, role } = parseBody(req);
  if (!identifier || !password) {
    return sendError(res, 400, 'Identifier and password are required');
  }

  if (role && role !== 'student') {
    return sendError(res, 401, 'Unauthorized');
  }

  const db = await getDb();
  const user = await db.collection('users').findOne({
    role: 'student',
    status: { $ne: 'inactive' },
    $or: [
      { email: identifier },
      { mobile: identifier },
      { userId: identifier },
      { roll: identifier }
    ]
  });

  if (!user) {
    return sendError(res, 401, 'Invalid login credentials');
  }

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    await db.collection('login_logs').insertOne({
      userId: user.userId,
      roll: user.roll,
      status: 'failed',
      reason: 'bad_password',
      createdAt: new Date()
    });
    return sendError(res, 401, 'Invalid login credentials');
  }

  await db.collection('login_logs').insertOne({
    userId: user.userId,
    roll: user.roll,
    status: 'success',
    createdAt: new Date()
  });

  return sendData(res, {
    token: signUserToken(user),
    user: publicUser(user)
  });
});
