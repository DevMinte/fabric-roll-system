import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { authRequired } from '../middleware/auth';
import { createRuleSchema } from '../schemas/validation';

const router = Router();

router.post('/', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = createRuleSchema.parse(req.body);
    
    const style = await prisma.style.findUnique({
      where: { id: validatedData.styleId } as any,
    });

    if (!style) {
      return res.status(404).json({
        success: false,
        error: 'Style not found',
      });
    }

    const rule = await prisma.rule.create({
      data: {
        styleId: validatedData.styleId,
        widthToleranceMin: validatedData.widthToleranceMin,
        widthToleranceMax: validatedData.widthToleranceMax,
        shrinkageToleranceMin: validatedData.shrinkageToleranceMin,
        shrinkageToleranceMax: validatedData.shrinkageToleranceMax,
      },
      include: {
        style: true,
      },
    });

    res.status(201).json({
      success: true,
      data: rule,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/by-style/:styleId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { styleId } = req.params;
    
    const style = await prisma.style.findUnique({
      where: { id: styleId } as any,
    });

    if (!style) {
      return res.status(404).json({
        success: false,
        error: 'Style not found',
      });
    }

    const rules = await prisma.rule.findMany({
      where: { styleId } as any,
      include: {
        style: true,
      },
      orderBy: {
        widthToleranceMin: 'asc',
      },
    });

    res.json({
      success: true,
      data: rules,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rules = await prisma.rule.findMany({
      include: {
        style: true,
      },
      orderBy: [
        { style: { name: 'asc' } },
        { widthToleranceMin: 'asc' },
      ],
    });

    res.json({
      success: true,
      data: rules,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const rule = await prisma.rule.findUnique({
      where: { id } as any,
      include: {
        style: true,
      },
    });

    if (!rule) {
      return res.status(404).json({
        success: false,
        error: 'Rule not found',
      });
    }

    res.json({
      success: true,
      data: rule,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const validatedData = createRuleSchema.parse(req.body);
    
    const existingRule = await prisma.rule.findUnique({
      where: { id } as any,
    });

    if (!existingRule) {
      return res.status(404).json({
        success: false,
        error: 'Rule not found',
      });
    }

    const updatedRule = await prisma.rule.update({
      where: { id } as any,
      data: {
        widthToleranceMin: validatedData.widthToleranceMin,
        widthToleranceMax: validatedData.widthToleranceMax,
        shrinkageToleranceMin: validatedData.shrinkageToleranceMin,
        shrinkageToleranceMax: validatedData.shrinkageToleranceMax,
      },
      include: {
        style: true,
      },
    });

    res.json({
      success: true,
      data: updatedRule,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const rule = await prisma.rule.findUnique({
      where: { id } as any,
    });

    if (!rule) {
      return res.status(404).json({
        success: false,
        error: 'Rule not found',
      });
    }

    await prisma.rule.delete({
      where: { id } as any,
    });

    res.json({
      success: true,
      message: 'Rule deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
