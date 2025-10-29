import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const styles = await prisma.style.findMany({
      orderBy: {
        name: 'asc',
      },
      include: {
        _count: {
          select: {
            rolls: true,
            rules: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: styles,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const style = await prisma.style.findUnique({
      where: { id: id as string },
      include: {
        rolls: true,
        rules: true,
      },
    });

    if (!style) {
      return res.status(404).json({
        success: false,
        error: 'Style not found',
      });
    }

    res.json({
      success: true,
      data: style,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
