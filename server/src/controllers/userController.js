import mongoose from 'mongoose';
import { fromNodeHeaders } from 'better-auth/node';
import { verifyPassword } from 'better-auth/crypto';
import { getAuth } from '../config/auth.js';
import { getMongoDb } from '../config/db.js';
import { uploadImageBuffer, deleteCloudinaryImage } from '../services/cloudinaryService.js';
import { recordActivity } from '../services/activityLogService.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

function formatUserDoc(u) {
  return {
    id: String(u.id || u._id),
    name: u.name,
    email: u.email,
    image: u.image || '',
    imagePublicId: u.imagePublicId || '',
    role: u.role || 'assistant',
    createdAt: u.createdAt,
  };
}

export async function listUsers(req, res, next) {
  try {
    const { search = '' } = req.query;
    const filter = {};
    if (search && String(search).trim()) {
      const q = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(q, 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }
    const users = await getMongoDb().collection('user').find(filter).sort({ createdAt: -1 }).toArray();
    return sendSuccess(res, users.map(formatUserDoc));
  } catch (err) {
    return next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role = 'assistant' } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return sendError(res, 'Name, valid email, and password (min 6 chars) are required.', 400);
    }

    const existing = await getMongoDb().collection('user').findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return sendError(res, 'A user with this email already exists.', 409);
    }

    let image = '';
    let imagePublicId = '';
    if (req.file) {
      const uploaded = await uploadImageBuffer(req.file.buffer, 'laksam_it_house/users');
      image = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const auth = getAuth();
    const created = await auth.api.createUser({
      body: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role: role === 'admin' ? 'admin' : 'assistant',
        data: { image, imagePublicId },
      },
      headers: fromNodeHeaders(req.headers),
    });

    await recordActivity({
      action: 'CREATE_USER',
      entityType: 'User',
      entityId: created?.user?.id || '',
      summary: `Created user ${email} (${role})`,
      dataSnapshot: { name, email, role, image },
      user: req.user,
    });

    return sendSuccess(res, formatUserDoc(created.user), 'User created successfully.', 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const userId = req.params.id;
    const {
      name,
      email,
      password = '',
      previousPassword = '',
      newPassword = '',
      confirmPassword = '',
      role,
    } = req.body;
    const auth = getAuth();
    const headers = fromNodeHeaders(req.headers);

    const db = getMongoDb();
    const objectIdQuery = mongoose.Types.ObjectId.isValid(userId)
      ? { $or: [{ id: userId }, { _id: new mongoose.Types.ObjectId(userId) }] }
      : { id: userId };
    const current = await db.collection('user').findOne(objectIdQuery);
    if (!current) return sendError(res, 'User not found.', 404);

    const updateData = {};
    if (name && name.trim()) updateData.name = name.trim();
    if (email && email.trim()) {
      const normalizedEmail = email.toLowerCase().trim();
      const duplicate = await db
        .collection('user')
        .findOne({ email: normalizedEmail, _id: { $ne: current._id } });
      if (duplicate) {
        return sendError(res, 'A user with this email already exists.', 409);
      }
      updateData.email = normalizedEmail;
    }

    if (role === 'admin' || role === 'assistant') {
      if (current.role === 'admin' && role !== 'admin') {
        const adminCount = await db.collection('user').countDocuments({ role: 'admin' });
        if (adminCount <= 1) {
          return sendError(
            res,
            'Cannot change role to assistant because at least one admin must remain in the system.',
            400
          );
        }
      }
      updateData.role = role;
    }

    const nextPasswordInput = newPassword || password;
    const wantsPasswordChange = Boolean(previousPassword || nextPasswordInput || confirmPassword);

    if (wantsPasswordChange) {
      if (!nextPasswordInput || nextPasswordInput.length < 6) {
        return sendError(res, 'New password must be at least 6 characters.', 400);
      }
      if (nextPasswordInput !== confirmPassword) {
        return sendError(res, 'New password and confirmation password do not match.', 400);
      }
      if (current.role === 'admin') {
        if (!previousPassword) {
          return sendError(res, 'Previous password is required to change an admin password.', 400);
        }
        const userIdVariants = [current._id, String(current._id), ...(current.id ? [current.id] : [])];
        const credentialAccount = await db.collection('account').findOne({
          providerId: 'credential',
          userId: { $in: userIdVariants },
        });
        const validPrevious =
          Boolean(credentialAccount?.password) &&
          (await verifyPassword({
            hash: credentialAccount.password,
            password: previousPassword,
          }));
        if (!validPrevious) {
          return sendError(res, 'Previous password is incorrect.', 400);
        }
      }
    }

    let oldPublicId = '';
    if (req.file) {
      const uploaded = await uploadImageBuffer(req.file.buffer, 'laksam_it_house/users');
      oldPublicId = current.imagePublicId || '';
      updateData.image = uploaded.url;
      updateData.imagePublicId = uploaded.publicId;
    }

    // Update password before role update so self-demotion in the same request still passes admin authorization.
    if (wantsPasswordChange) {
      await auth.api.setUserPassword({
        body: { userId, newPassword: nextPasswordInput },
        headers,
      });
    }

    let updated = null;
    if (Object.keys(updateData).length > 0) {
      updated = await auth.api.adminUpdateUser({
        body: { userId, data: updateData },
        headers,
      });
    }

    if (oldPublicId) {
      await deleteCloudinaryImage(oldPublicId);
    }

    await recordActivity({
      action: 'UPDATE_USER',
      entityType: 'User',
      entityId: userId,
      summary: `Updated user ${updateData.email || current.email}`,
      dataSnapshot: { userId, ...updateData, passwordUpdated: wantsPasswordChange },
      user: req.user,
    });

    return sendSuccess(res, formatUserDoc(updated?.user || { ...current, ...updateData }), 'User updated.');
  } catch (err) {
    return next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const userId = req.params.id;
    if (String(userId) === String(req.user.id)) {
      return sendError(res, 'You cannot delete your own active account.', 400);
    }

    const db = getMongoDb();
    const objectIdQuery = mongoose.Types.ObjectId.isValid(userId)
      ? { $or: [{ id: userId }, { _id: new mongoose.Types.ObjectId(userId) }] }
      : { id: userId };
    const target = await db.collection('user').findOne(objectIdQuery);
    if (!target) return sendError(res, 'User not found.', 404);

    if (target.role === 'admin') {
      const adminCount = await db.collection('user').countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return sendError(res, 'Cannot delete the last remaining admin.', 400);
      }
    }

    const auth = getAuth();
    await auth.api.removeUser({
      body: { userId },
      headers: fromNodeHeaders(req.headers),
    });

    if (target.imagePublicId) {
      await deleteCloudinaryImage(target.imagePublicId);
    }

    await recordActivity({
      action: 'DELETE_USER',
      entityType: 'User',
      entityId: userId,
      summary: `Deleted user ${target.email}`,
      dataSnapshot: { email: target.email, name: target.name },
      user: req.user,
    });

    return sendSuccess(res, { id: userId }, 'User deleted.');
  } catch (err) {
    return next(err);
  }
}
