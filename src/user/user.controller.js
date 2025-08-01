// src/controllers/user.controller.js
import User from './user.model.js';
import { uploadToCloudinary } from '../middlewares/multer-uploads.js';
import { handleErrorResponse } from '../helpers/handleResponse.js';

/**
 * Obtener todos los usuarios
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')                    // no devolver contraseña
      .lean();

    const formatted = users.map(u => ({
      id: u._id,
      username: u.username,
      email: u.email,
      bio: u.bio,
      profilePicture: u.profilePicture || 'https://placehold.co/40x40?text=User',
      name: u.name,
      surname: u.surname,
      dateOfBirth: u.dateOfBirth,
      followersCount: u.followers.length,
      followingCount: u.following.length,
      role: u.role,
      status: u.status,
      createdAt: u.createdAt,
      joinedAt: u.joinedAt,
    }));

    return res.status(200).json({
      success: true,
      message: 'Usuarios obtenidos exitosamente',
      users: formatted
    });
  } catch (err) {
    console.error('Error al obtener usuarios:', err);
    return handleErrorResponse(res, 500, 'Error al obtener usuarios', err.message);
  }
};

/**
 * Obtener un usuario por su ID
 */
export const getUserById = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId)
      .select('-password')
      .lean();
    if (!user) {
      return handleErrorResponse(res, 404, 'Usuario no encontrado');
    }

    user.profilePicture = user.profilePicture || 'https://placehold.co/40x40?text=User';

    return res.status(200).json({
      success: true,
      message: 'Usuario encontrado',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        bio: user.bio,
        profilePicture: user.profilePicture,
        name: user.name,
        surname: user.surname,
        dateOfBirth: user.dateOfBirth,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        joinedAt: user.joinedAt
      }
    });
  } catch (err) {
    console.error('Error al obtener usuario:', err);
    return handleErrorResponse(res, 500, 'Error al obtener usuario', err.message);
  }
};

/**
 * Actualizar usuario
 */
export const updateUser = async (req, res) => {
  const { userId } = req.params;
  const {
    username,
    bio,
    dateOfBirth,
    name,
    surname
  } = req.body;

  if (!username || !req.body.email) {
    return handleErrorResponse(res, 400, 'El nombre de usuario y correo son obligatorios');
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return handleErrorResponse(res, 404, 'Usuario no encontrado');
    }

    // Subir nueva foto si existe
    if (req.file) {
      user.profilePicture = await uploadToCloudinary(req, 'profile-pictures');
    }

    // Actualizar campos
    user.username     = username;
    user.bio          = bio ?? user.bio;
    user.dateOfBirth  = dateOfBirth ?? user.dateOfBirth;
    user.name         = name ?? user.name;
    user.surname      = surname ?? user.surname;
    user.updatedAt    = Date.now();

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      user: {
        username: user.username,
        bio: user.bio,
        profilePicture: user.profilePicture,
        name: user.name,
        surname: user.surname,
        dateOfBirth: user.dateOfBirth
      }
    });
  } catch (err) {
    console.error('Error al actualizar usuario:', err);
    // Duplicado username/email
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return handleErrorResponse(res, 400, `El ${field} ya está en uso`);
    }
    return handleErrorResponse(res, 500, 'Error al actualizar usuario', err.message);
  }
};

/**
 * Desactivar usuario (borrado lógico)
 */
export const deactivateUser = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return handleErrorResponse(res, 404, 'Usuario no encontrado');
    }
    user.status    = false;
    user.updatedAt = Date.now();
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Usuario desactivado exitosamente'
    });
  } catch (err) {
    console.error('Error al desactivar usuario:', err);
    return handleErrorResponse(res, 500, 'Error al desactivar usuario', err.message);
  }
};

/**
 * Eliminar usuario (borrado físico)
 */
export const deleteUser = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return handleErrorResponse(res, 404, 'Usuario no encontrado');
    }
    return res.status(200).json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (err) {
    console.error('Error al eliminar usuario:', err);
    return handleErrorResponse(res, 500, 'Error al eliminar usuario', err.message);
  }
};
