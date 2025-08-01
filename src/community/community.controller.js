// src/controllers/community.controller.js
import Community from './community.model.js';
import { uploadToCloudinary } from '../middlewares/multer-uploads.js';
import { handleErrorResponse } from '../helpers/handleResponse.js';

/**
 * Crear una comunidad (admin).
 */
export const createCommunity = async (req, res) => {
  try {
    const { name, description, department } = req.body;
    const adminId = req.user.id;

    if (!name?.trim()) {
      return handleErrorResponse(res, 400, 'El nombre es obligatorio');
    }

    let communityPicture = 'https://placehold.co/80x80?text=Community';
    if (req.file) {
      communityPicture = await uploadToCloudinary(req, 'communities');
    }

    const community = new Community({
      name: name.trim(),
      description,
      department,
      adminId,
      communityPicture,
      participants: [adminId]
    });

    await community.save();

    return res.status(201).json({
      success: true,
      message: 'Comunidad creada exitosamente',
      community: {
        id: community._id,
        name: community.name,
        description: community.description,
        department: community.department,
        adminId: community.adminId,
        communityPicture: community.communityPicture,
        participants: community.participants,
        createdAt: community.createdAt,
        updatedAt: community.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al crear la comunidad:', err);
    if (err.code === 11000) {
      return handleErrorResponse(res, 400, 'Ya existe una comunidad con ese nombre');
    }
    return handleErrorResponse(res, 500, 'Error al crear la comunidad', err.message);
  }
};

/**
 * Obtener todas las comunidades.
 */
export const getAllCommunities = async (req, res) => {
  try {
    const communities = await Community.find()
      .sort({ createdAt: -1 })
      .lean();

    const formatted = communities.map(c => ({
      id: c._id,
      name: c.name,
      description: c.description,
      department: c.department,
      adminId: c.adminId,
      communityPicture: c.communityPicture,
      participants: c.participants,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    }));

    return res.status(200).json({
      success: true,
      message: 'Comunidades obtenidas exitosamente',
      communities: formatted
    });
  } catch (err) {
    console.error('Error al obtener comunidades:', err);
    return handleErrorResponse(res, 500, 'Error al obtener comunidades', err.message);
  }
};

/**
 * Obtener comunidad por ID.
 */
export const getCommunityById = async (req, res) => {
  const { communityId } = req.params;
  try {
    const c = await Community.findById(communityId).lean();
    if (!c) {
      return handleErrorResponse(res, 404, 'Comunidad no encontrada');
    }
    return res.status(200).json({
      success: true,
      message: 'Comunidad encontrada',
      community: {
        id: c._id,
        name: c.name,
        description: c.description,
        department: c.department,
        adminId: c.adminId,
        communityPicture: c.communityPicture,
        participants: c.participants,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al obtener la comunidad:', err);
    return handleErrorResponse(res, 500, 'Error al obtener la comunidad', err.message);
  }
};

/**
 * Unirse a la comunidad.
 */
export const joinCommunity = async (req, res) => {
  const { communityId } = req.params;
  const userId = req.user.id;
  try {
    const community = await Community.findById(communityId);
    if (!community) {
      return handleErrorResponse(res, 404, 'Comunidad no encontrada');
    }
    if (community.participants.includes(userId)) {
      return handleErrorResponse(res, 400, 'Ya eres participante de esta comunidad');
    }
    community.participants.push(userId);
    community.updatedAt = Date.now();
    await community.save();

    return res.status(200).json({
      success: true,
      message: 'Te has unido a la comunidad exitosamente',
      participants: community.participants
    });
  } catch (err) {
    console.error('Error al unirse a la comunidad:', err);
    return handleErrorResponse(res, 500, 'Error al unirse a la comunidad', err.message);
  }
};

/**
 * Salir de la comunidad.
 */
export const leaveCommunity = async (req, res) => {
  const { communityId } = req.params;
  const userId = req.user.id;
  try {
    const community = await Community.findById(communityId);
    if (!community) {
      return handleErrorResponse(res, 404, 'Comunidad no encontrada');
    }
    if (!community.participants.includes(userId)) {
      return handleErrorResponse(res, 400, 'No eres participante de esta comunidad');
    }
    community.participants = community.participants.filter(p => p.toString() !== userId);
    community.updatedAt = Date.now();
    await community.save();

    return res.status(200).json({
      success: true,
      message: 'Has salido de la comunidad',
      participants: community.participants
    });
  } catch (err) {
    console.error('Error al salir de la comunidad:', err);
    return handleErrorResponse(res, 500, 'Error al salir de la comunidad', err.message);
  }
};

/**
 * Actualizar comunidad.
 */
export const updateCommunity = async (req, res) => {
  const { communityId } = req.params;
  const { name, description, department } = req.body;
  try {
    const community = await Community.findById(communityId);
    if (!community) {
      return handleErrorResponse(res, 404, 'Comunidad no encontrada');
    }

    if (name !== undefined)        community.name = name.trim();
    if (description !== undefined) community.description = description;
    if (department !== undefined)  community.department  = department;

    if (req.file) {
      community.communityPicture = await uploadToCloudinary(req, 'communities');
    }
    community.updatedAt = Date.now();

    await community.save();

    return res.status(200).json({
      success: true,
      message: 'Comunidad actualizada exitosamente',
      community: {
        id: community._id,
        name: community.name,
        description: community.description,
        department: community.department,
        communityPicture: community.communityPicture,
        updatedAt: community.updatedAt
      }
    });
  } catch (err) {
    console.error('Error al actualizar la comunidad:', err);
    if (err.code === 11000) {
      return handleErrorResponse(res, 400, 'El nombre de comunidad ya existe');
    }
    return handleErrorResponse(res, 500, 'Error al actualizar la comunidad', err.message);
  }
};

/**
 * Eliminar comunidad.
 */
export const deleteCommunity = async (req, res) => {
  const { communityId } = req.params;
  try {
    const community = await Community.findByIdAndDelete(communityId);
    if (!community) {
      return handleErrorResponse(res, 404, 'Comunidad no encontrada');
    }
    return res.status(200).json({
      success: true,
      message: 'Comunidad eliminada exitosamente'
    });
  } catch (err) {
    console.error('Error al eliminar la comunidad:', err);
    return handleErrorResponse(res, 500, 'Error al eliminar la comunidad', err.message);
  }
};
