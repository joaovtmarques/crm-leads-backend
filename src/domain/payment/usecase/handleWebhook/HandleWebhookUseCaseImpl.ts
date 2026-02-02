import crypto from "node:crypto";

import type { HandleWebhookUseCase } from "./HandleWebhookUseCase";
import type { HandleWebhookCommand } from "./HandleWebhookCommand";

import type { PaymentRepository } from "@/domain/payment/repository/PaymentRepository";
import type { PaymentGateway } from "@/domain/payment/gateway/PaymentGateway";
import type { PackageRepository } from "@/domain/package/repository/PackageRepository";
import type { UserRepository } from "@/domain/user/repository/UserRepository";
import type { PurchaseRepository } from "@/domain/purchase/repository/PurchaseRepository";

import {
  PaymentAlreadyProcessedError,
  PaymentNotFoundError,
  InvalidPaymentStatusError,
} from "@/domain/payment/errors/PaymentErrors";
import { Purchase } from "@/domain/purchase/model/Purchase";
import { PurchaseType } from "@/domain/purchase/enums/PurchaseType";
import type { HandleWebhookResult } from "./HandleWebHookResult";

export class HandleWebhookUseCaseImpl implements HandleWebhookUseCase {
  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly paymentGateway: PaymentGateway,
    private readonly packageRepository: PackageRepository,
    private readonly userRepository: UserRepository,
    private readonly purchaseRepository: PurchaseRepository
  ) {}

  async execute(command: HandleWebhookCommand): Promise<HandleWebhookResult> {
    if (command.provider !== "MERCADOPAGO") {
      throw new InvalidPaymentStatusError("provider");
    }

    const paymentInfo = await this.paymentGateway.getPayment(command.paymentId);

    const externalReference = paymentInfo.externalReference;
    if (!externalReference) {
      throw new PaymentNotFoundError();
    }

    const payment =
      await this.paymentRepository.findByExternalReference(externalReference);
    if (!payment) throw new PaymentNotFoundError();

    if (payment.toJSON().providerPaymentId) {
      throw new PaymentAlreadyProcessedError();
    }

    if (paymentInfo.status === "approved") {
      const pkg = await this.packageRepository.findById(payment.packageId);
      if (!pkg) throw new Error("Pacote não encontrado.");

      const user = await this.userRepository.findById(payment.userId);
      if (!user || !user.active)
        throw new Error("Usuário inválido ou inativo.");

      payment.approve(paymentInfo.id);
      await this.paymentRepository.save(payment);

      const purchase = Purchase.create({
        id: crypto.randomUUID(),
        userId: payment.userId,
        packageId: payment.packageId,
        remaining: pkg.totalLeads,
        type: PurchaseType.PAID,
      });

      await this.purchaseRepository.create(purchase);

      // soma créditos no user
      user.addCredits(pkg.totalLeads);
      await this.userRepository.save(user);

      return { processed: true };
    }

    if (paymentInfo.status === "rejected") {
      payment.reject(paymentInfo.id);
      await this.paymentRepository.save(payment);
      return { processed: true };
    }

    if (paymentInfo.status === "cancelled") {
      payment.cancel();
      await this.paymentRepository.save(payment);
      return { processed: true };
    }

    // pending/in_process/etc: não processa nada
    return { processed: false };
  }
}
