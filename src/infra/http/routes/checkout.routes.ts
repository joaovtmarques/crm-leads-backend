import { Router } from "express";

import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaPackageRepository } from "@/infra/repositories/PrismaPackageRepository";
import { PrismaPaymentRepository } from "@/infra/repositories/PrismaPaymentRepository";
import { PrismaPurchaseRepository } from "@/infra/repositories/PrismaPurchaseRepository";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";

import { MercadoPagoGateway } from "@/infra/mercadopago/MercadoPagoGateway";

import { authMiddleware } from "../middlewares/authMiddleware";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

import { CheckoutController } from "../controllers/CheckoutController";
import { MercadoPagoWebhookController } from "../controllers/MercadoPagoWebhookController";

import { CreateCheckoutUseCaseImpl } from "@/domain/payment/usecase/createCheckout/CreateCheckoutUseCaseImpl";
import { HandleWebhookUseCaseImpl } from "@/domain/payment/usecase/handleWebhook/HandleWebhookUseCaseImpl";

const router = Router();

const userRepository = new PrismaUserRepository(prisma);
const packageRepository = new PrismaPackageRepository(prisma);
const paymentRepository = new PrismaPaymentRepository(prisma);
const purchaseRepository = new PrismaPurchaseRepository(prisma);

const paymentGateway = new MercadoPagoGateway();

const createCheckoutUseCase = new CreateCheckoutUseCaseImpl(
  packageRepository,
  paymentRepository,
  paymentGateway
);
const handleWebhookUseCase = new HandleWebhookUseCaseImpl(
  paymentRepository,
  paymentGateway,
  packageRepository,
  userRepository,
  purchaseRepository
);

const checkoutController = new CheckoutController(createCheckoutUseCase);
const mpWebhookController = new MercadoPagoWebhookController(
  handleWebhookUseCase
);

const userContext = createUserContextMiddleware(userRepository);

router.post(
  "/packages/:id/checkout",
  authMiddleware,
  userContext,
  checkoutController.create
);

router.post("/webhooks/mercadopago", mpWebhookController.handle);

export { router as checkoutRouter };
