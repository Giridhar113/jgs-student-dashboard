import { methodNotAllowed, parseBody, sendData, sendError, wrapHandler } from '../lib/api-utils.js';
import { requireRole } from '../lib/auth.js';

export default wrapHandler(async function messages(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const body = parseBody(req);
  if (body.toRole !== 'faculty' || !body.subject || !body.message) {
    return sendError(res, 400, 'Faculty, subject, and message are required');
  }

  const messageRecord = {
    fromRole: 'student',
    fromUserId: auth.user.userId,
    fromName: auth.user.name,
    toRole: 'faculty',
    toUserId: body.toUserId || null,
    subject: body.subject,
    message: body.message,
    status: 'sent',
    read: false,
    createdAt: new Date()
  };

  const result = await auth.db.collection('messages').insertOne(messageRecord);
  return sendData(res, { message: { ...messageRecord, _id: result.insertedId } }, 201);
});
