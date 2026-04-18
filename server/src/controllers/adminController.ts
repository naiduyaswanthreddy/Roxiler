import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import { AuthRequest, PaginationQuery } from '../types';
import { createUserSchema, createStoreSchema } from '../services/validation';

export const getDashboardStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    res.json({
      success: true,
      data: { totalUsers, totalStores, totalRatings },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', search, filterRole } = req.query as PaginationQuery;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (filterRole) {
      where.role = filterRole;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getStores = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', search } = req.query as PaginationQuery;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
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
          owner: { select: { name: true, email: true, address: true } },
          ratings: { select: { rating: true } },
        },
      }),
      prisma.store.count({ where }),
    ]);

    const storesWithRating = stores.map(store => {
      const avgRating = store.ratings.length > 0
        ? store.ratings.reduce((sum, r) => sum + r.rating, 0) / store.ratings.length
        : 0;
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        owner: store.owner,
        rating: parseFloat(avgRating.toFixed(2)),
        createdAt: store.createdAt,
      };
    });

    res.json({
      success: true,
      data: storesWithRating,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createUserSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
      select: { id: true, name: true, email: true, address: true, role: true },
    });

    res.status(201).json({ success: true, data: user, message: 'User created successfully' });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ success: false, message: error.errors[0].message });
      return;
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createStore = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createStoreSchema.parse(req.body);

    const owner = await prisma.user.findUnique({ where: { id: data.ownerId } });
    if (!owner) {
      res.status(404).json({ success: false, message: 'Owner not found' });
      return;
    }

    if (owner.role !== 'STORE_OWNER') {
      res.status(400).json({ success: false, message: 'Selected user is not a store owner' });
      return;
    }

    const existingStore = await prisma.store.findUnique({ where: { email: data.email } });
    if (existingStore) {
      res.status(400).json({ success: false, message: 'Store email already exists' });
      return;
    }

    const existingOwnerStore = await prisma.store.findUnique({ where: { ownerId: data.ownerId } });
    if (existingOwnerStore) {
      res.status(400).json({ success: false, message: 'Owner already has a store' });
      return;
    }

    const store = await prisma.store.create({
      data,
      include: { owner: { select: { name: true, email: true, address: true } } },
    });

    res.status(201).json({ success: true, data: store, message: 'Store created successfully' });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ success: false, message: error.errors[0].message });
      return;
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getUserDetails = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (user.role === 'STORE_OWNER') {
      const store = await prisma.store.findUnique({
        where: { ownerId: user.id },
        include: { ratings: { select: { rating: true } } },
      });

      if (store) {
        const avgRating = store.ratings.length > 0
          ? store.ratings.reduce((sum, r) => sum + r.rating, 0) / store.ratings.length
          : 0;
        res.json({ success: true, data: { ...user, rating: parseFloat(avgRating.toFixed(2)) } });
        return;
      }
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};