// src/controllers/comment.controller.js
import Comment from './comment.model.js';
import Thread from '../thread/thread.model.js';
import { handleErrorResponse } from '../helpers/handleResponse.js';

/**
 * Crea un comentario en un hilo.
 */
export const createComment = async (req, res) => {
  try {
    const { threadId, content } = req.body;
    const authorId = req.user.id;

    if (!content?.trim()) {
      return handleErrorResponse(res, 400, 'El contenido del comentario es obligatorio');
    }

    // Verificar que el hilo existe
    const thread = await Thread.findById(threadId);
    if (!thread) {
      return handleErrorResponse(res, 404, 'Hilo no encontrado');
    }

    const comment = new Comment({
      threadId,
      authorId,
      content: content.trim()
    });

    await comment.save();

    return res.status(201).json({
      success: true,
      message: 'Comentario creado exitosamente',
      comment: {
        id: comment._id,
        threadId: comment.threadId,
        authorId: comment.authorId,
        content: comment.content,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al crear el comentario:', err);
    return handleErrorResponse(res, 500, 'Error al crear el comentario', err.message);
  }
};

/**
 * Obtiene todos los comentarios de un hilo, ordenados por fecha de creación descendente.
 */
export const getCommentsByThread = async (req, res) => {
  const { threadId } = req.params;
  try {
    // Verificar hilo
    const thread = await Thread.findById(threadId);
    if (!thread) {
      return handleErrorResponse(res, 404, 'Hilo no encontrado');
    }

    const comments = await Comment.find({ threadId })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = comments.map(c => ({
      id: c._id,
      threadId: c.threadId,
      authorId: c.authorId,
      content: c.content,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    }));

    return res.status(200).json({
      success: true,
      message: 'Comentarios obtenidos exitosamente',
      comments: formatted
    });
  } catch (err) {
    console.error('Error al obtener comentarios:', err);
    return handleErrorResponse(res, 500, 'Error al obtener comentarios', err.message);
  }
};

/**
 * Actualiza un comentario por su ID.
 * Solo el autor puede actualizar.
 */
export const updateComment = async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;
  const userId = req.user.id;

  if (!content?.trim()) {
    return handleErrorResponse(res, 400, 'El contenido del comentario es obligatorio');
  }

  try {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return handleErrorResponse(res, 404, 'Comentario no encontrado');
    }

    if (comment.authorId.toString() !== userId) {
      return handleErrorResponse(res, 403, 'No tienes permiso para actualizar este comentario');
    }

    comment.content   = content.trim();
    comment.updatedAt = Date.now();
    await comment.save();

    return res.status(200).json({
      success: true,
      message: 'Comentario actualizado exitosamente',
      comment: {
        id: comment._id,
        content: comment.content,
        updatedAt: comment.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al actualizar el comentario:', err);
    return handleErrorResponse(res, 500, 'Error al actualizar el comentario', err.message);
  }
};

/**
 * Elimina un comentario por su ID.
 * Solo el autor puede eliminar.
 */
export const deleteComment = async (req, res) => {
  const { commentId } = req.params;
  const userId = req.user.id;

  try {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return handleErrorResponse(res, 404, 'Comentario no encontrado');
    }

    if (comment.authorId.toString() !== userId) {
      return handleErrorResponse(res, 403, 'No tienes permiso para eliminar este comentario');
    }

    await comment.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Comentario eliminado exitosamente'
    });
  } catch (err) {
    console.error('Error al eliminar el comentario:', err);
    return handleErrorResponse(res, 500, 'Error al eliminar el comentario', err.message);
  }
};
