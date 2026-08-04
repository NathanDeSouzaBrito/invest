import 'dotenv/config';
import { createHash } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { ClosureReason, InvestmentStatus } from '../src/generated/prisma/enums';

const CUSTOMER_ID = '11111111-1111-4111-8111-111111111111';
const PRODUCT_ID = '22222222-2222-4222-8222-222222222222';
const INVESTMENT_ID = '33333333-3333-4333-8333-333333333333';
const INVITATION_ID = '44444444-4444-4444-8444-444444444444';

function getRequiredEnvironmentVariable(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Environment variable ${name} is required`);
  }

  return value;
}

const connectionString = getRequiredEnvironmentVariable('DATABASE_URL');

const reviewToken = getRequiredEnvironmentVariable('DEMO_REVIEW_TOKEN');

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

function createDateFromNow(days: number): Date {
  const date = new Date();

  date.setUTCDate(date.getUTCDate() + days);

  return date;
}

async function main(): Promise<void> {
  const tokenHash = createHash('sha256').update(reviewToken).digest('hex');

  const customer = await prisma.customer.upsert({
    where: {
      id: CUSTOMER_ID,
    },
    update: {
      name: 'Mariana Oliveira',
      email: 'cliente.demo@invest.local',
    },
    create: {
      id: CUSTOMER_ID,
      name: 'Mariana Oliveira',
      email: 'cliente.demo@invest.local',
    },
  });

  const product = await prisma.financialProduct.upsert({
    where: {
      id: PRODUCT_ID,
    },
    update: {
      name: 'Renda Fixa Digital',
      category: 'Renda fixa',
      description:
        'Produto financeiro utilizado exclusivamente para demonstração.',
    },
    create: {
      id: PRODUCT_ID,
      name: 'Renda Fixa Digital',
      category: 'Renda fixa',
      description:
        'Produto financeiro utilizado exclusivamente para demonstração.',
    },
  });

  const investment = await prisma.investment.upsert({
    where: {
      id: INVESTMENT_ID,
    },
    update: {
      customerId: customer.id,
      productId: product.id,
      amount: '12500.00',
      startedAt: createDateFromNow(-367),
      closedAt: createDateFromNow(-2),
      status: InvestmentStatus.CLOSED,
      closureReason: ClosureReason.MATURITY,
    },
    create: {
      id: INVESTMENT_ID,
      customerId: customer.id,
      productId: product.id,
      amount: '12500.00',
      startedAt: createDateFromNow(-367),
      closedAt: createDateFromNow(-2),
      status: InvestmentStatus.CLOSED,
      closureReason: ClosureReason.MATURITY,
    },
  });

  const invitation = await prisma.reviewInvitation.upsert({
    where: {
      id: INVITATION_ID,
    },
    update: {
      investmentId: investment.id,
      tokenHash,
      expiresAt: createDateFromNow(7),
    },
    create: {
      id: INVITATION_ID,
      investmentId: investment.id,
      tokenHash,
      expiresAt: createDateFromNow(7),
    },
  });

  console.log('Seed concluído com sucesso.');
  console.log(`Cliente: ${customer.name}`);
  console.log(`Produto: ${product.name}`);
  console.log(`Investimento: ${investment.id}`);
  console.log(`Convite: ${invitation.id}`);
  console.log(`Token de demonstração: ${reviewToken}`);
}

main()
  .catch((error: unknown) => {
    console.error('Erro ao executar o seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
