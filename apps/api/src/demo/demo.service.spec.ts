import { ForbiddenException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash } from "node:crypto";
import { PrismaService } from "../database/prisma.service";
import { DemoService } from "./demo.service";

type DemoTransactionClient = {
  customer: {
    upsert: jest.Mock<Promise<{ id: string }>, [unknown]>;
  };
  financialProduct: {
    upsert: jest.Mock<Promise<{ id: string }>, [unknown]>;
  };
  investment: {
    create: jest.Mock<Promise<{ id: string }>, [unknown]>;
  };
  reviewInvitation: {
    create: jest.Mock<Promise<{ id: string }>, [unknown]>;
  };
};

type TransactionCallback = (
  transaction: DemoTransactionClient,
) => Promise<void>;

describe("DemoService", () => {
  const customerUpsert = jest.fn<Promise<{ id: string }>, [unknown]>();
  const productUpsert = jest.fn<Promise<{ id: string }>, [unknown]>();
  const investmentCreate = jest.fn<Promise<{ id: string }>, [unknown]>();
  const invitationCreate = jest.fn<Promise<{ id: string }>, [unknown]>();
  const getConfiguration = jest.fn<string, [string, string]>();

  const transactionClient: DemoTransactionClient = {
    customer: {
      upsert: customerUpsert,
    },
    financialProduct: {
      upsert: productUpsert,
    },
    investment: {
      create: investmentCreate,
    },
    reviewInvitation: {
      create: invitationCreate,
    },
  };

  const transaction = jest.fn<Promise<void>, [TransactionCallback]>(
    async (callback) => callback(transactionClient),
  );

  const prismaMock = {
    $transaction: transaction,
  } as unknown as PrismaService;

  const configServiceMock = {
    get: getConfiguration,
  } as unknown as ConfigService;

  let service: DemoService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new DemoService(prismaMock, configServiceMock);

    getConfiguration.mockImplementation((key, defaultValue) => {
      if (key === "ENABLE_DEMO_ENDPOINTS") {
        return "true";
      }

      if (key === "FRONTEND_URL") {
        return "http://localhost:5173";
      }

      return defaultValue;
    });
    customerUpsert.mockResolvedValue({
      id: "11111111-1111-4111-8111-111111111111",
    });
    productUpsert.mockResolvedValue({
      id: "22222222-2222-4222-8222-222222222222",
    });
    investmentCreate.mockResolvedValue({
      id: "33333333-3333-4333-8333-333333333333",
    });
    invitationCreate.mockResolvedValue({
      id: "44444444-4444-4444-8444-444444444444",
    });
  });

  it("creates a closed investment and a unique invitation when demo endpoints are enabled", async () => {
    const beforeCreation = Date.now();
    const result = await service.createReviewInvitation();

    expect(result.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(result.url).toBe(`http://localhost:5173/avaliar/${result.token}`);
    expect(result.expiresAt.getTime()).toBeGreaterThan(beforeCreation);

    expect(customerUpsert).toHaveBeenCalledTimes(1);
    expect(productUpsert).toHaveBeenCalledTimes(1);
    const investmentArguments = investmentCreate.mock.calls[0][0];
    const invitationArguments = invitationCreate.mock.calls[0][0];

    expect(investmentArguments).toHaveProperty("data.status", "CLOSED");
    expect(investmentArguments).toHaveProperty(
      "data.closureReason",
      "MATURITY",
    );
    expect(invitationArguments).toHaveProperty(
      "data.tokenHash",
      createHash("sha256").update(result.token).digest("hex"),
    );
    expect(invitationArguments).toHaveProperty(
      "data.expiresAt",
      result.expiresAt,
    );
  });

  it("denies invitation generation when demo endpoints are disabled", async () => {
    getConfiguration.mockImplementation((key, defaultValue) =>
      key === "ENABLE_DEMO_ENDPOINTS" ? "false" : defaultValue,
    );

    await expect(service.createReviewInvitation()).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(transaction).not.toHaveBeenCalled();
  });
});
