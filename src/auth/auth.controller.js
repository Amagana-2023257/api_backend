// src/controllers/auth.controller.js
import User from '../user/user.model.js';
import { generateJWT } from '../helpers/generate-jwt.js';
import { handleErrorResponse } from '../helpers/handleResponse.js';
import { uploadToCloudinary } from '../middlewares/multer-uploads.js';
import { validationResult } from 'express-validator';

export const register = async (req, res) => {
  // Validación express-validator
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return handleErrorResponse(res, 400, 'Datos inválidos', errors.array());
  }

  try {
    const { email, password, username, name, surname, bio, dateOfBirth } = req.body;

    // 1) Foto obligatoria
    if (!req.file) {
      return handleErrorResponse(res, 400, 'La foto está vacía', [{ param: 'profilePicture', msg: 'La foto está vacía' }]);
    }

    // 2) Subir a Cloudinary
    const profilePicture = await uploadToCloudinary(req, 'profile-pictures');

    // 3) Crear usuario en MongoDB
    const user = new User({
      email,
      password,
      username,
      name,
      surname,
      bio,
      dateOfBirth,
      profilePicture
    });

    await user.save();

    // 4) Generar JWT
    const token = await generateJWT(user._id);

    return res.status(201).json({
      success: true,
      message: 'Usuario creado con éxito',
      userDetails: {
        token,
        username: user.username,
        email: user.email,
        profilePicture,
        name: user.name,
        surname: user.surname,
        dateOfBirth: user.dateOfBirth,
        role: user.role,
        followersCount: user.followers.length,
        followingCount: user.following.length
      }
    });
  } catch (err) {
    console.error('Error en registro:', err);
    // Si es duplicado de índice
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return handleErrorResponse(res, 400, `El ${field} ya está en uso`);
    }
    return handleErrorResponse(res, 500, 'Error en el registro del usuario', err.message);
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1) Buscar usuario
    const user = await User.findOne({ email });
    if (!user) {
      return handleErrorResponse(res, 404, 'Usuario no encontrado');
    }

    // 2) Verificar password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return handleErrorResponse(res, 401, 'Credenciales inválidas');
    }

    // 3) Generar token
    const token = await generateJWT(user._id);

    return res.status(200).json({
      success: true,
      message: 'Inicio de sesión exitoso',
      userDetails: {
        token,
        username: user.username,
        email: user.email,
        bio: user.bio,
        role: user.role,
        profilePicture: user.profilePicture || 'https://placehold.co/40x40?text=User',
        name: user.name,
        surname: user.surname,
        dateOfBirth: user.dateOfBirth,
        followersCount: user.followers.length,
        followingCount: user.following.length
      }
    });
  } catch (err) {
    console.error('Error al iniciar sesión:', err);
    return handleErrorResponse(res, 500, 'Error al iniciar sesión', err.message);
  }
};
