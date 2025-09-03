const express = require('express');
const RadioStation = require('../models/RadioStation');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/stations/filters/locations - Obtener ubicaciones únicas
router.get('/filters/locations', async (req, res) => {
  try {
    const locations = await RadioStation.getLocations();
    
    res.json({
      success: true,
      data: {
        locations
      }
    });

  } catch (error) {
    console.error('Error obteniendo ubicaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/stations/filters/categories - Obtener categorías únicas
router.get('/filters/categories', async (req, res) => {
  try {
    const categories = await RadioStation.getCategories();
    
    res.json({
      success: true,
      data: {
        categories
      }
    });

  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/stations/stats - Obtener estadísticas (solo admin)
router.get('/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await RadioStation.getStats();
    
    res.json({
      success: true,
      data: {
        stats
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/stations - Obtener todas las estaciones (con filtros opcionales)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { location, category, search } = req.query;
    
    const filters = {};
    if (location) filters.location = location;
    if (category) filters.category = category;
    if (search) filters.search = search;

    const stations = await RadioStation.getByFilters(filters);

    res.json({
      success: true,
      data: {
        stations,
        count: stations.length
      }
    });

  } catch (error) {
    console.error('Error obteniendo estaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/stations/:id - Obtener una estación específica
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const station = await RadioStation.findById(id);
    
    if (!station) {
      return res.status(404).json({
        success: false,
        message: 'Estación no encontrada'
      });
    }

    res.json({
      success: true,
      data: {
        station
      }
    });

  } catch (error) {
    console.error('Error obteniendo estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/stations - Crear nueva estación (solo admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, url, location, category } = req.body;

    // Validaciones
    if (!name || !url || !location || !category) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son requeridos (name, url, location, category)'
      });
    }

    // Validar URL
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'URL inválida'
      });
    }

    const stationData = {
      name: name.trim(),
      url: url.trim(),
      location: location.trim(),
      category: category.trim(),
      created_by: req.user.id
    };

    const newStation = await RadioStation.create(stationData);

    res.status(201).json({
      success: true,
      message: 'Estación creada exitosamente',
      data: {
        station: newStation
      }
    });

  } catch (error) {
    console.error('Error creando estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/stations/:id - Actualizar estación (solo admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, url, location, category } = req.body;

    // Verificar que la estación existe
    const existingStation = await RadioStation.findById(id);
    if (!existingStation) {
      return res.status(404).json({
        success: false,
        message: 'Estación no encontrada'
      });
    }

    // Validar URL si se proporciona
    if (url) {
      try {
        new URL(url);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'URL inválida'
        });
      }
    }

    const updateData = {};
    if (name) updateData.name = name.trim();
    if (url) updateData.url = url.trim();
    if (location) updateData.location = location.trim();
    if (category) updateData.category = category.trim();

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay campos para actualizar'
      });
    }

    const updatedStation = await RadioStation.update(id, updateData);

    res.json({
      success: true,
      message: 'Estación actualizada exitosamente',
      data: {
        station: updatedStation
      }
    });

  } catch (error) {
    console.error('Error actualizando estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// DELETE /api/stations/:id - Eliminar estación (solo admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que la estación existe
    const existingStation = await RadioStation.findById(id);
    if (!existingStation) {
      return res.status(404).json({
        success: false,
        message: 'Estación no encontrada'
      });
    }

    const deleted = await RadioStation.delete(id);

    if (deleted) {
      res.json({
        success: true,
        message: 'Estación eliminada exitosamente'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error eliminando la estación'
      });
    }

  } catch (error) {
    console.error('Error eliminando estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
