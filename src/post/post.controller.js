// src/controllers/post.controller.js
import Post from './post.model.js';
import { handleErrorResponse } from '../helpers/handleResponse.js';
import { uploadToCloudinary } from '../middlewares/multer-uploads.js';

/**
 * Crea una publicación — ahora con imagen opcional.
 */
export const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const authorId = req.user.id;  // asume middleware auth

    if (!title?.trim() || !content?.trim()) {
      return handleErrorResponse(res, 400, 'El título y contenido son obligatorios');
    }

    let postImageUrl = null;
    if (req.file) {
      postImageUrl = await uploadToCloudinary(req, 'posts');
    }

    const post = new Post({
      title: title.trim(),
      content: content.trim(),
      authorId,
      postImageUrl
    });

    await post.save();

    return res.status(201).json({
      success: true,
      message: 'Publicación creada exitosamente',
      post: {
        id: post._id,
        title: post.title,
        content: post.content,
        authorId: post.authorId,
        postImageUrl: post.postImageUrl,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al crear la publicación:', err);
    return handleErrorResponse(res, 500, 'Error al crear la publicación', err.message);
  }
};

/**
 * Listar todas las publicaciones.
 */
export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .lean();

    const formatted = posts.map(p => ({
      id: p._id,
      title: p.title,
      content: p.content,
      authorId: p.authorId,
      postImageUrl: p.postImageUrl,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt
    }));

    return res.status(200).json({
      success: true,
      message: 'Publicaciones obtenidas exitosamente',
      posts: formatted
    });
  } catch (err) {
    console.error('Error al obtener publicaciones:', err);
    return handleErrorResponse(res, 500, 'Error al obtener publicaciones', err.message);
  }
};

/**
 * Obtener publicación por ID.
 */
export const getPostById = async (req, res) => {
  const { postId } = req.params;
  try {
    const post = await Post.findById(postId).lean();
    if (!post) {
      return handleErrorResponse(res, 404, 'Publicación no encontrada');
    }

    return res.status(200).json({
      success: true,
      message: 'Publicación obtenida exitosamente',
      post: {
        id: post._id,
        title: post.title,
        content: post.content,
        authorId: post.authorId,
        postImageUrl: post.postImageUrl,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al obtener la publicación:', err);
    return handleErrorResponse(res, 500, 'Error al obtener la publicación', err.message);
  }
};

/**
 * Actualizar publicación — ahora con reemplazo de imagen opcional.
 */
export const updatePost = async (req, res) => {
  const { postId } = req.params;
  const { title, content } = req.body;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return handleErrorResponse(res, 404, 'Publicación no encontrada');
    }

    if (title?.trim()) post.title = title.trim();
    if (content?.trim()) post.content = content.trim();
    post.updatedAt = Date.now();

    if (req.file) {
      post.postImageUrl = await uploadToCloudinary(req, 'posts');
    }

    await post.save();

    return res.status(200).json({
      success: true,
      message: 'Publicación actualizada exitosamente',
      post: {
        id: post._id,
        title: post.title,
        content: post.content,
        authorId: post.authorId,
        postImageUrl: post.postImageUrl,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al actualizar la publicación:', err);
    return handleErrorResponse(res, 500, 'Error al actualizar la publicación', err.message);
  }
};

/**
 * Eliminar publicación.
 */
export const deletePost = async (req, res) => {
  const { postId } = req.params;
  try {
    const post = await Post.findByIdAndDelete(postId);
    if (!post) {
      return handleErrorResponse(res, 404, 'Publicación no encontrada');
    }
    return res.status(200).json({
      success: true,
      message: 'Publicación eliminada exitosamente'
    });
  } catch (err) {
    console.error('Error al eliminar la publicación:', err);
    return handleErrorResponse(res, 500, 'Error al eliminar la publicación', err.message);
  }
};
