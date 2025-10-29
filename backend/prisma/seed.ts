const { PrismaClient } = require('@prisma/client');

const prismaSeed = new PrismaClient();

async function main() {
  const style1 = await prismaSeed.style.create({
    data: {
      name: '666765',
    },
  });

  const style2 = await prismaSeed.style.create({
    data: {
      name: '777123',
    },
  });
  const rolls = [
    {
      styleId: style1.id,
      rollId: '001',
      fabricWidth: 150.5,
      widthShrinkage: 2.5,
      length: 45.0,
      location: 'A1-B2',
      isBalance: false,
    },
    {
      styleId: style1.id,
      rollId: '002',
      fabricWidth: 149.8,
      widthShrinkage: -1.2,
      length: 32.5,
      location: 'A1-B3',
      isBalance: true, // This is a balance roll
    },
    {
      styleId: style1.id,
      rollId: '003',
      fabricWidth: 151.2,
      widthShrinkage: 3.1,
      length: 55.7,
      location: 'A2-B1',
      isBalance: false,
    },
    {
      styleId: style2.id,
      rollId: '004',
      fabricWidth: 148.9,
      widthShrinkage: -0.8,
      length: 28.3,
      location: 'B1-C2',
      isBalance: false,
    },
  ];

  for (const rollData of rolls) {
    await prismaSeed.roll.create({
      data: rollData,
    });
  }

  // Create sample rules
  const rules = [
    {
      styleId: style1.id,
      widthToleranceMin: 148.0,
      widthToleranceMax: 152.0,
      shrinkageToleranceMin: -2.0,
      shrinkageToleranceMax: 4.0,
    },
    {
      styleId: style2.id,
      widthToleranceMin: 147.0,
      widthToleranceMax: 151.0,
      shrinkageToleranceMin: -1.5,
      shrinkageToleranceMax: 3.5,
    },
  ];

  for (const ruleData of rules) {
    await prismaSeed.rule.create({
      data: ruleData,
    });
  }

  // Create sample allocation logs
  await prismaSeed.allocationLog.create({
    data: {
      styleName: '666765',
      rollIdUsed: '001',
      lengthConsumed: 15.0,
      balanceLength: 30.0,
    },
  });
}

main()
  .catch((e) => {
    process.exit(1);
  })
  .finally(async () => {
    await prismaSeed.$disconnect();
  });
