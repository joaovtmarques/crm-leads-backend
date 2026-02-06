import { PaymentNotFoundError } from "@/domain/payment/errors/PaymentErrors";
import { Payment } from "@/domain/payment/model/Payment";
import type { PaymentRepository } from "@/domain/payment/repository/PaymentRepository";
import { PrismaClient } from "@prisma/client";

export class PrismaPaymentRepository implements PaymentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(payment: Payment): Promise<void> {
    const data = payment.toJSON();

    await this.prisma.payment.create({
      data: {
        id: data.id,
        provider: data.provider,
        status: data.status,
        userId: data.userId,
        packageId: data.packageId,
        amountCents: data.amountCents,
        externalReference: data.externalReference,
        providerPreferenceId: data.providerPreferenceId,
        providerPaymentId: data.providerPaymentId,
        createdAt: data.createdAt,
      },
    });
  }

  async save(payment: Payment): Promise<void> {
    const data = payment.toJSON();

    const result = await this.prisma.payment.updateMany({
      where: {
        externalReference: data.externalReference,
      },
      data: {
        status: data.status,
        providerPaymentId: data.providerPaymentId,
        providerPreferenceId: data.providerPreferenceId,
        provider: data.provider,
        userId: data.userId,
        packageId: data.packageId,
        amountCents: data.amountCents,
      },
    });

    if (result.count === 0) {
      throw new PaymentNotFoundError();
    }
  }

  async findByExternalReference(
    externalReference: string
  ): Promise<Payment | null> {
    const record = await this.prisma.payment.findUnique({
      where: { externalReference },
    });

    if (!record) return null;

    return Payment.create({
      id: record.id,
      provider: record.provider,
      status: record.status,
      userId: record.userId,
      packageId: record.packageId,
      amountCents: record.amountCents,
      externalReference: record.externalReference,
      providerPreferenceId: record.providerPreferenceId,
      providerPaymentId: record.providerPaymentId,
      createdAt: record.createdAt,
    });
  }

  async findByProviderPaymentId(
    providerPaymentId: string
  ): Promise<Payment | null> {
    const record = await this.prisma.payment.findUnique({
      where: { providerPaymentId },
    });

    if (!record) return null;

    return Payment.create({
      id: record.id,
      provider: record.provider,
      status: record.status,
      userId: record.userId,
      packageId: record.packageId,
      amountCents: record.amountCents,
      externalReference: record.externalReference,
      providerPreferenceId: record.providerPreferenceId,
      providerPaymentId: record.providerPaymentId,
      createdAt: record.createdAt,
    });
  }
}
