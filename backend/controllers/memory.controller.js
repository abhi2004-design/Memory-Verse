import Memory from '../models/Memory.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';

export const uploadMemory = async (req, res, next) => {
  try {
    const { type, title, description, tags, mood, date, content } = req.body;

    let memoryData = {
      user: req.user.id,
      type,
      title: title || '',
      description: description || '',
      tags: tags
        ? Array.isArray(tags)
          ? tags
          : tags.split(',').map(t => t.trim().toLowerCase())
        : [],
      mood: mood || null,
      date: date ? new Date(date) : new Date()
    };

    if (type === 'text') {
      if (!content) return res.status(400).json({ message: 'Text content is required' });
      memoryData.content = content;
    } else if (req.file) {
      memoryData.content = req.file.path;
      memoryData.cloudinaryPublicId = req.file.filename;
      if (type === 'video') {
        memoryData.thumbnail = req.file.path
          .replace('/upload/', '/upload/so_0,w_400,h_300,c_fill/')
          .replace(/\.[^.]+$/, '.jpg');
      }
    } else {
      return res.status(400).json({ message: 'File is required for image/video memories' });
    }

    const memory = await Memory.create(memoryData);
    res.status(201).json({ message: 'Memory created successfully', memory });
  } catch (error) {
    next(error);
  }
};

export const getMemories = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20,
      startDate, endDate,
      tags, mood, type,
      sort = '-date'
    } = req.query;

    const filter = { user: req.user.id };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (tags) filter.tags = { $in: tags.split(',').map(t => t.trim().toLowerCase()) };
    if (mood) filter.mood = mood;
    if (type) filter.type = type;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Memory.countDocuments(filter);
    const memories = await Memory.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      memories,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        hasMore: skip + memories.length < total
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMemoryById = async (req, res, next) => {
  try {
    const memory = await Memory.findOne({ _id: req.params.id, user: req.user.id });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });
    res.json({ memory });
  } catch (error) {
    next(error);
  }
};

export const updateMemory = async (req, res, next) => {
  try {
    const { title, description, tags, mood, date } = req.body;
    const update = {};
    if (title !== undefined) update.title = title;
    if (description !== undefined) update.description = description;
    if (tags !== undefined)
      update.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim().toLowerCase());
    if (mood !== undefined) update.mood = mood || null;
    if (date !== undefined) update.date = new Date(date);

    const memory = await Memory.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      update,
      { new: true }
    );
    if (!memory) return res.status(404).json({ message: 'Memory not found' });
    res.json({ message: 'Memory updated successfully', memory });
  } catch (error) {
    next(error);
  }
};

export const deleteMemory = async (req, res, next) => {
  try {
    const memory = await Memory.findOne({ _id: req.params.id, user: req.user.id });
    if (!memory) return res.status(404).json({ message: 'Memory not found' });

    // FIXED: was checking wrong field name (cloudinaryPublicIds vs cloudinaryPublicId)
    if (memory.cloudinaryPublicId) {
      const resourceType = memory.type === 'video' ? 'video' : 'image';
      await deleteFromCloudinary(memory.cloudinaryPublicId, resourceType);
    }

    await memory.deleteOne();
    res.json({ message: 'Memory deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [total, byType, byMood, topTags] = await Promise.all([
      Memory.countDocuments({ user: userId }),
      Memory.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ]),
      Memory.aggregate([
        { $match: { user: userId, mood: { $ne: null } } },
        { $group: { _id: '$mood', count: { $sum: 1 } } }
      ]),
      Memory.aggregate([
        { $match: { user: userId } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { tag: '$_id', count: 1, _id: 0 } }
      ])
    ]);

    res.json({
      total,
      byType: Object.fromEntries(byType.map(b => [b._id, b.count])),
      byMood: Object.fromEntries(byMood.map(b => [b._id, b.count])),
      topTags
    });
  } catch (error) {
    next(error);
  }
};
