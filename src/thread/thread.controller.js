// src/controllers/thread.controller.js
import Thread from './thread.model.js';
import { handleErrorResponse } from '../helpers/handleResponse.js';

/**
 * Crea un hilo en una comunidad.
 * El usuario autenticado se obtiene de req.user.id.
 */
export const createThread = async (req, res) => {
  try {
    const { communityId, title, content } = req.body;
    const authorId = req.user.id;

    if (!communityId || !title?.trim() || !content?.trim()) {
      return handleErrorResponse(res, 400, 'communityId, title y content son obligatorios');
    }

    const thread = new Thread({
      communityId,
      authorId,
      title: title.trim(),
      content: content.trim()
    });

    await thread.save();

    return res.status(201).json({
      success: true,
      message: 'Hilo creado exitosamente',
      thread: {
        id: thread._id,
        communityId: thread.communityId,
        authorId: thread.authorId,
        title: thread.title,
        content: thread.content,
        likes: thread.likes,
        createdAt: thread.createdAt,
        updatedAt: thread.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al crear el hilo:', err);
    return handleErrorResponse(res, 500, 'Error al crear el hilo', err.message);
  }
};

/**
 * Listar hilos de una comunidad, ordenados por creación descendente.
 */
export const getThreadsByCommunity = async (req, res) => {
  const { communityId } = req.params;
  try {
    if (!communityId) {
      return handleErrorResponse(res, 400, 'communityId es obligatorio');
    }

    const threads = await Thread.find({ communityId })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = threads.map(t => ({
      id: t._id,
      communityId: t.communityId,
      authorId: t.authorId,
      title: t.title,
      content: t.content,
      likes: t.likes,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt
    }));

    return res.status(200).json({
      success: true,
      message: 'Hilos obtenidos exitosamente',
      threads: formatted
    });
  } catch (err) {
    console.error('Error al obtener hilos:', err);
    return handleErrorResponse(res, 500, 'Error al obtener hilos', err.message);
  }
};

/**
 * Obtener un hilo por su ID.
 */
export const getThreadById = async (req, res) => {
  const { threadId } = req.params;
  try {
    if (!threadId) {
      return handleErrorResponse(res, 400, 'threadId es obligatorio');
    }

    const thread = await Thread.findById(threadId).lean();
    if (!thread) {
      return handleErrorResponse(res, 404, 'Hilo no encontrado');
    }

    return res.status(200).json({
      success: true,
      message: 'Hilo encontrado',
      thread: {
        id: thread._id,
        communityId: thread.communityId,
        authorId: thread.authorId,
        title: thread.title,
        content: thread.content,
        likes: thread.likes,
        createdAt: thread.createdAt,
        updatedAt: thread.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al obtener el hilo:', err);
    return handleErrorResponse(res, 500, 'Error al obtener el hilo', err.message);
  }
};
