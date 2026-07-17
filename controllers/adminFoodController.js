const Food = require('../model/foodModel');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.adminAddFood = async (req, res) => {
  const { itemName, item_name, category, price, description, photo } = req.body;

  const normalizedItemName = (itemName || item_name || '').toString().trim();
  const normalizedCategory = (category || '').toString().trim();
  const normalizedDescription = (description || '').toString().trim();
  const normalizedPhoto = (photo || '').toString().trim();

  if (!normalizedItemName || !normalizedCategory || price === undefined || price === null || price === '' || !normalizedDescription || !normalizedPhoto) {
    return res.status(400).json({
      status: false,
      message: 'Item name, category, price, description, and photo are required'
    });
  }

  const parsedPrice = Number(price);

  if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
    return res.status(400).json({
      status: false,
      message: 'Price must be a valid non-negative number'
    });
  }

  try {
    const newFoodItem = new Food({
      itemName: normalizedItemName,
      category: normalizedCategory,
      price: parsedPrice,
      description: normalizedDescription,
      photo: normalizedPhoto
    });

    await newFoodItem.save();

    return res.status(201).json({
      status: true,
      message: 'Food item added successfully',
      data: {
        id: newFoodItem._id,
        itemName: newFoodItem.itemName,
        category: newFoodItem.category,
        price: newFoodItem.price,
        description: newFoodItem.description,
        photo: newFoodItem.photo,
        createdAt: newFoodItem.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Something went wrong while adding the food item',
      error: error.message
    });
  }
};

exports.getFoodItems = async (req, res) => {
  try {
    const foodCategory = req.query.food_category;
    const normalizedCategory = foodCategory ? String(foodCategory).trim() : '';

    const query = normalizedCategory
      ? { category: { $regex: `^${escapeRegExp(normalizedCategory)}$`, $options: 'i' } }
      : {};

    const foodItems = await Food.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      status: true,
      message: normalizedCategory
        ? 'Food items filtered by category'
        : 'All food items fetched successfully',
      data: foodItems
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Something went wrong while fetching food items',
      error: error.message
    });
  }
};
