import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { authRequired } from '../middleware/auth';
import { availableRollsSchema, consumeRollSchema } from '../schemas/validation';

type RollWithStyle = {
  id: string;
  styleId: string;
  rollId: string;
  fabricWidth: number;
  widthShrinkage: number;
  length: number;
  location: string;
  isBalance: boolean;
  style: {
    id: string;
    name: string;
  };
};

const router = Router();

router.get('/categorize/:ruleId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ruleId = req.params.ruleId as string;
    
    const rule = await prisma.rule.findUnique({
      where: { id: ruleId },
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

    const allRolls = await prisma.roll.findMany({
      where: { styleId: rule.styleId },
      include: {
        style: true,
      },
    });

    const positiveShrinkageRolls = allRolls.filter((roll: RollWithStyle) => roll.widthShrinkage >= 0);
    const negativeShrinkageRolls = allRolls.filter((roll: RollWithStyle) => roll.widthShrinkage < 0);

    const positiveShrinkageWidthValid = positiveShrinkageRolls.filter((roll: RollWithStyle) => 
      roll.fabricWidth >= rule.widthToleranceMin && roll.fabricWidth <= rule.widthToleranceMax
    );
    
    const negativeShrinkageWidthValid = negativeShrinkageRolls.filter((roll: RollWithStyle) => 
      roll.fabricWidth >= rule.widthToleranceMin && roll.fabricWidth <= rule.widthToleranceMax
    );

    const positiveShrinkageFinalValid = positiveShrinkageWidthValid.filter((roll: RollWithStyle) =>
      roll.widthShrinkage >= rule.shrinkageToleranceMin && roll.widthShrinkage <= rule.shrinkageToleranceMax
    );
    
    const negativeShrinkageFinalValid = negativeShrinkageWidthValid.filter((roll: RollWithStyle) =>
      roll.widthShrinkage >= rule.shrinkageToleranceMin && roll.widthShrinkage <= rule.shrinkageToleranceMax
    );

    const finalValidRolls = [...positiveShrinkageFinalValid, ...negativeShrinkageFinalValid];

    finalValidRolls.sort((a: RollWithStyle, b: RollWithStyle) => {
      if (a.isBalance !== b.isBalance) {
        return a.isBalance ? -1 : 1;
      }
      return a.length - b.length;
    });

    res.json({
      success: true,
      data: {
        rule,
        categorizedRolls: {
          totalRolls: allRolls.length,
          validRolls: finalValidRolls.length,
          positiveShrinkage: positiveShrinkageFinalValid.length,
          negativeShrinkage: negativeShrinkageFinalValid.length,
          rolls: finalValidRolls,
        },
        filteringSteps: {
          step1_separation: {
            positive: positiveShrinkageRolls.length,
            negative: negativeShrinkageRolls.length,
          },
          step2_width_filtering: {
            positive: positiveShrinkageWidthValid.length,
            negative: negativeShrinkageWidthValid.length,
          },
          step3_shrinkage_filtering: {
            positive: positiveShrinkageFinalValid.length,
            negative: negativeShrinkageFinalValid.length,
          },
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/available-rolls', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = availableRollsSchema.parse(req.body);
    
    const style = await prisma.style.findUnique({
      where: { id: validatedData.styleId },
    });

    if (!style) {
      return res.status(404).json({
        success: false,
        error: 'Style not found',
      });
    }

    const availableRolls = await prisma.roll.findMany({
      where: {
        styleId: validatedData.styleId,
        length: {
          gte: validatedData.requiredLength,
        },
      },
      include: {
        style: true,
      },
    });

    availableRolls.sort((a: RollWithStyle, b: RollWithStyle) => {
      if (a.isBalance !== b.isBalance) {
        return a.isBalance ? -1 : 1;
      }
      return a.length - b.length;
    });

    res.json({
      success: true,
      data: {
        styleId: validatedData.styleId,
        styleName: style.name,
        requiredLength: validatedData.requiredLength,
        availableRolls: availableRolls.length,
        rolls: availableRolls,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/consume', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = consumeRollSchema.parse(req.body);
    
    const result = await prisma.$transaction(async (tx) => {
      const roll = await tx.roll.findUnique({
        where: { id: validatedData.rollId },
        include: {
          style: true,
        },
      });

      if (!roll) {
        throw new Error('Roll not found');
      }

      if (roll.length < validatedData.requiredLength) {
        throw new Error(`Insufficient length. Available: ${roll.length}m, Required: ${validatedData.requiredLength}m`);
      }

      const newLength = roll.length - validatedData.requiredLength;

      let updatedRoll: any = null;

      if (newLength === 0) {
        await tx.roll.delete({
          where: { id: validatedData.rollId },
        });
      } else {
        updatedRoll = await tx.roll.update({
          where: { id: validatedData.rollId },
          data: {
            length: newLength,
            isBalance: true,
          },
          include: {
            style: true,
          },
        });
      }

      const allocationLog = await tx.allocationLog.create({
        data: {
          styleName: roll.style.name,
          rollIdUsed: roll.rollId,
          lengthConsumed: validatedData.requiredLength,
          balanceLength: newLength,
        },
      });

      return {
        consumed: {
          originalRoll: roll,
          lengthConsumed: validatedData.requiredLength,
          balanceLength: newLength,
        },
        updatedRoll,
        allocationLog,
        rollDeleted: newLength === 0,
      };
    });

    res.json({
      success: true,
      message: result.rollDeleted 
        ? 'Roll consumed completely and deleted' 
        : 'Roll consumed partially and updated',
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
});

router.get('/logs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { styleName, limit = '50' } = req.query;
    
    let whereClause: any = {};
    
    if (styleName) {
      whereClause.styleName = styleName as string;
    }

    const logs = await prisma.allocationLog.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc',
      },
      take: parseInt(limit as string),
    });

    res.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/logs/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    
    const log = await prisma.allocationLog.findUnique({
      where: { id },
    });

    if (!log) {
      return res.status(404).json({
        success: false,
        error: 'Allocation log not found',
      });
    }

    res.json({
      success: true,
      data: log,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/categorize/:ruleId/snapshot', authRequired, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ruleId = req.params.ruleId as string;

    const rule = await prisma.rule.findUnique({ where: { id: ruleId }, include: { style: true } });
    if (!rule) {
      return res.status(404).json({ success: false, error: 'Rule not found' });
    }

    const allRolls = await prisma.roll.findMany({ where: { styleId: rule.styleId }, include: { style: true } });

    const pos = allRolls.filter((r: any) => r.widthShrinkage >= 0);
    const neg = allRolls.filter((r: any) => r.widthShrinkage < 0);
    const posWidth = pos.filter((r: any) => r.fabricWidth >= rule.widthToleranceMin && r.fabricWidth <= rule.widthToleranceMax);
    const negWidth = neg.filter((r: any) => r.fabricWidth >= rule.widthToleranceMin && r.fabricWidth <= rule.widthToleranceMax);
    const posFinal = posWidth.filter((r: any) => r.widthShrinkage >= rule.shrinkageToleranceMin && r.widthShrinkage <= rule.shrinkageToleranceMax);
    const negFinal = negWidth.filter((r: any) => r.widthShrinkage >= rule.shrinkageToleranceMin && r.widthShrinkage <= rule.shrinkageToleranceMax);
    const finalValid = [...posFinal, ...negFinal];

    const ops: any[] = [(prisma as any).categorizedRoll.deleteMany({ where: { ruleId } })];
    if (finalValid.length > 0) {
      ops.push((prisma as any).categorizedRoll.createMany({ data: finalValid.map((r: any) => ({ ruleId, rollId: r.id })), skipDuplicates: true }));
    }
    await prisma.$transaction(ops);

    res.json({ success: true, data: { ruleId, inserted: finalValid.length } });
  } catch (error) {
    next(error);
  }
});

router.get('/categorized/:ruleId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ruleId = req.params.ruleId as string;
    const rule = await prisma.rule.findUnique({ where: { id: ruleId }, include: { style: true } });
    if (!rule) {
      return res.status(404).json({ success: false, error: 'Rule not found' });
    }

    const mappings = await (prisma as any).categorizedRoll.findMany({ where: { ruleId }, include: { roll: { include: { style: true } } }, orderBy: { createdAt: 'desc' } });
    const rolls = mappings.map((m: any) => m.roll as any);
    rolls.sort((a: any, b: any) => (a.isBalance === b.isBalance ? a.length - b.length : a.isBalance ? -1 : 1));

    res.json({ success: true, data: { rule, count: rolls.length, rolls } });
  } catch (error) {
    next(error);
  }
});

export default router;
