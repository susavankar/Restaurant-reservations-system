// server/routes/menuRoutes.js
import express from 'express';
import { store } from '../data/store.js';

const router = express.Router();

// GET /api/menu/categories - List distinct categories
router.get('/categories', async (req, res) => {
  const categories = await store.getMenuCategories();
  res.json({
    success: true,
    categories
  });
});

// GET /api/menu - Get menu items (optional category or dietary filter)
router.get('/', async (req, res) => {
  const { category, dietary } = req.query;
  const items = await store.getMenu(category, dietary);
  res.json({
    success: true,
    count: items.length,
    items
  });
});

// GET /api/menu/:id - Get single menu item
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const item = await store.getMenuItemById(id);
  if (!item) {
    return res.status(404).json({ success: false, message: `Menu item "${id}" not found.` });
  }
  return res.json({ success: true, item });
});

// POST /api/menu - Add new menu item
router.post('/', async (req, res) => {
  const { name, category, price, description, dietary, isSpecial, calories } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Dish name and price are required.'
    });
  }

  const newItem = await store.addMenuItem({
    name: name.trim(),
    category: category || 'Mains',
    price: Number(price),
    description: description ? description.trim() : '',
    dietary: Array.isArray(dietary) ? dietary : [],
    isSpecial: Boolean(isSpecial),
    calories: calories || ''
  });

  return res.status(201).json({
    success: true,
    message: `Menu item "${newItem.name}" created successfully.`,
    item: newItem
  });
});

// PUT /api/menu/:id - Update menu item
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, category, price, description, dietary, isSpecial, calories } = req.body;

  const updated = await store.updateMenuItem(id, {
    ...(name && { name: name.trim() }),
    ...(category && { category }),
    ...(price !== undefined && { price: Number(price) }),
    ...(description !== undefined && { description: description.trim() }),
    ...(dietary && { dietary: Array.isArray(dietary) ? dietary : [] }),
    ...(isSpecial !== undefined && { isSpecial: Boolean(isSpecial) }),
    ...(calories !== undefined && { calories })
  });

  if (!updated) {
    return res.status(404).json({ success: false, message: `Menu item "${id}" not found.` });
  }

  return res.json({
    success: true,
    message: `Menu item "${updated.name}" updated successfully.`,
    item: updated
  });
});

// DELETE /api/menu/:id - Delete menu item
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const deleted = await store.deleteMenuItem(id);

  if (!deleted) {
    return res.status(404).json({ success: false, message: `Menu item "${id}" not found.` });
  }

  return res.json({
    success: true,
    message: `Menu item "${id}" deleted successfully.`
  });
});

export default router;
