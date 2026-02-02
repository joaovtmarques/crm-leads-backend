import crypto from "node:crypto";

import type { CreateCheckoutUseCase } from "./CreateCheckoutUseCase";
import type { CreateCheckoutCommand } from "./CreateCheckoutCommand";
import type { CreateCheckoutResult } from "./CreateCheckoutResult";

import type { PackageRepository } from "@/domain/package/repository/PackageRepository";
import type { PaymentRepository } from "@/domain/payment/repository/PaymentRepository";
import type { PaymentGateway } from "@/domain/payment/gateway/PaymentGateway";
import { Payment } from "@/domain/payment/model/Payment";
import { PackageNotFoundError } from "@/domain/package/errors/PackageErrors";

export class CreateCheckoutUseCaseImpl implements CreateCheckoutUseCase {
  constructor(
    private readonly packageRepository: PackageRepository,
    private readonly paymentRepository: PaymentRepository,
    private readonly paymentGateway: PaymentGateway
  ) {}

  async execute(command: CreateCheckoutCommand): Promise<CreateCheckoutResult> {
    const pkg = await this.packageRepository.findById(command.packageId);
    if (!pkg) {
      throw new PackageNotFoundError("Pacote não encontrado.");
    }

    const externalReference = crypto.randomUUID();

    const payment = Payment.create({
      id: crypto.randomUUID(),
      provider: "MERCADOPAGO",
      userId: command.userId,
      packageId: command.packageId,
      amountCents: pkg.priceCents,
      externalReference,
    });

    const notificationUrl = process.env.MP_WEBHOOK_URL ?? "";

    const checkout = await this.paymentGateway.createCheckout({
      externalReference,
      title: pkg.toJSON().name,
      quantity: 1,
      unitPriceCents: pkg.priceCents,
      payerEmail: command.userEmail,
      notificationUrl,
    });

    payment.setPreferenceId(checkout.preferenceId);

    await this.paymentRepository.create(payment);

    return { checkoutUrl: checkout.initPoint };
  }
}
