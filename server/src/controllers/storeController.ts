import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest, PaginationQuery } from '../types';
import { ratingSchema } from '../services/validation';

export const getStores = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'asc', search } = req.query as PaginationQuery;
    const userId = req.user!.id;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          ratings: { select: { rating: true } },
        },
      }),
      prisma.store.count({ where }),
    ]);

    const userRatings = await prisma.rating.findMany({
      where: { userId, storeId: { in: stores.map(s => s.id) } },
      select: { storeId: true, rating: true },
    });

    const userRatingMap = new Map(userRatings.map(r => [r.storeId, r.rating]));

    const storesWithRatings = stores.map(store => {
      const avgRating = store.ratings.length > 0
        ? store.ratings.reduce((sum, r) => sum + r.rating, 0) / store.ratings.length
        : 0;
      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating: parseFloat(avgRating.toFixed(2)),
        userRating: userRatingMap.get(store.id) || null,
      };
    });

    res.json({
      success: true,
      data: storesWithRatings,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const submitRating = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = ratingSchema.parse(req.body);
    const userId = req.user!.id;

    const store = await prisma.store.findUnique({ where: { id: data.storeId } });
    if (!store) {
      res.status(404).json({ success: false, message: 'Store not found' });
      return;
    }

    const existingRating = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId: data.storeId } },
    });

    if (existingRating) {
      res.status(400).json({ success: false, message: 'You have already rated this store. Use update instead.' });
      return;
    }

    const rating = await prisma.rating.create({
      data: { userId, storeId: data.storeId, rating: data.rating },
    });

    res.status(201).json({ success: true, data: rating, message: 'Rating submitted successfully' });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ success: false, message: error.errors[0].message });
      return;
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateRating = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { storeId } = req.params;
    const data = ratingSchema.parse({ storeId, ...req.body });
    const userId = req.user!.id;

    const store = await prisma.store.findUnique({ where: { id: data.storeId } });
    if (!store) {
      res.status(404).json({ success: false, message: 'Store not found' });
      return;
    }

    const existingRating = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId: data.storeId } },
    });

    if (!existingRating) {
      res.status(404).json({ success: false, message: 'You have not rated this store yet' });
      return;
    }

    const rating = await prisma.rating.update({
      where: { id: existingRating.id },
      data: { rating: data.rating },
    });

    res.json({ success: true, data: rating, message: 'Rating updated successfully' });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ success: false, message: error.errors[0].message });
      return;
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};