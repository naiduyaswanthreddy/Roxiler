import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../types';

export const getOwnerDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user!.id;

    const store = await prisma.store.findUnique({
      where: { ownerId },
      include: {
        ratings: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    if (!store) {
      res.status(404).json({ success: false, message: 'Store not found' });
      return;
    }

    const avgRating = store.ratings.length > 0
      ? store.ratings.reduce((sum, r) => sum + r.rating, 0) / store.ratings.length
      : 0;

    const raters = store.ratings.map(r => ({
      id: r.user.id,
      name: r.user.name,
      email: r.user.email,
      rating: r.rating,
    }));

    res.json({
      success: true,
      data: {
        store: { id: store.id, name: store.name, email: store.email, address: store.address },
        averageRating: parseFloat(avgRating.toFixed(2)),
        totalRatings: store.ratings.length,
        raters,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getStoreRatings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user!.id;

    const store = await prisma.store.findUnique({
      where: { ownerId },
      include: {
        ratings: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    if (!store) {
      res.status(404).json({ success: false, message: 'Store not found' });
      return;
    }

    res.json({
      success: true,
      data: store.ratings.map(r => ({
        id: r.id,
        userId: r.user.id,
        userName: r.user.name,
        userEmail: r.user.email,
        rating: r.rating,
        createdAt: r.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};