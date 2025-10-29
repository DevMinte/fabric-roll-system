import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { authRequired } from '../middleware/auth';
import { createRollSchema, updateRollSchema } from '../schemas/validation';

const router = Router();

router.post('/', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = createRollSchema.parse(req.body);
    
    let style = await prisma.style.findUnique({
      where: { name: validatedData.style },
    });

    if (!style) {
      style = await prisma.style.create({
        data: { name: validatedData.style },
      });
    }

    const roll = await prisma.roll.create({
      data: {
        styleId: style.id,
        rollId: validatedData.rollId,
        fabricWidth: validatedData.fabricWidth,
        widthShrinkage: validatedData.widthShrinkage,
        length: validatedData.length,
        location: validatedData.location,
      },
      include: {
        style: true,
      },
    });

    res.status(201).json({
      success: true,
      data: roll,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { styleId, styleName } = req.query;
    
    let whereClause: any = {};
    
    if (styleId) {
      whereClause.styleId = styleId as string;
    } else if (styleName) {
      whereClause.style = {
        name: styleName as string,
      };
    }

    const rolls = await prisma.roll.findMany({
      where: whereClause,
      include: {
        style: true,
      },
      orderBy: [
        { isBalance: 'desc' },
        { length: 'asc' },
      ],
    });

    res.json({
      success: true,
      data: rolls,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const roll = await prisma.roll.findUnique({
      where: { id } as any,
      include: {
        style: true,
      },
    });

    if (!roll) {
      return res.status(404).json({
        success: false,
        error: 'Roll not found',
      });
    }

    res.json({
      success: true,
      data: roll,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const roll = await prisma.roll.findUnique({
      where: { id } as any,
    });

    if (!roll) {
      return res.status(404).json({
        success: false,
        error: 'Roll not found',
      });
    }

    await prisma.roll.delete({
      where: { id } as any,
    });

    res.json({
      success: true,
      message: 'Roll deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = updateRollSchema.parse(req.body);

    const existing = await prisma.roll.findUnique({ where: { id } as any, include: { style: true } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Roll not found' });
    }

    let styleIdToUse: string | undefined = undefined;
    if (data.style) {
      const foundOrCreated = await prisma.style.upsert({
        where: { name: data.style },
        update: {},
        create: { name: data.style },
      });
      styleIdToUse = foundOrCreated.id;
    }

    const updateData: any = {};
    if (styleIdToUse) updateData.styleId = styleIdToUse;
    if (data.fabricWidth !== undefined) updateData.fabricWidth = data.fabricWidth;
    if (data.widthShrinkage !== undefined) updateData.widthShrinkage = data.widthShrinkage;
    if (data.length !== undefined) updateData.length = data.length;
    if (data.location !== undefined) updateData.location = data.location;

    const updated = await prisma.roll.update({
      where: { id } as any,
      data: updateData,
      include: { style: true },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
