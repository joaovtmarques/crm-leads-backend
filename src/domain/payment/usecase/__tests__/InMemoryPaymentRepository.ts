import type { PaymentRepository } from "@/domain/payment/repository/PaymentRepository";
import { Payment } from "@/domain/payment/model/Payment";

export class InMemoryPaymentRepository implements PaymentRepository {
  private items: Payment[] = [];

  async create(payment: Payment): Promise<void> {
    this.items.push(payment);
  }

  async save(payment: Payment): Promise<void> {
    const idx = this.items.findIndex(
      (p) => p.toJSON().externalReference === payment.toJSON().externalReference
    );
    if (idx >= 0) this.items[idx] = payment;
  }

  async findByExternalReference(
    externalReference: string
  ): Promise<Payment | null> {
    return (
      this.items.find(
        (p) => p.toJSON().externalReference === externalReference
      ) ?? null
    );
  }

  async findByProviderPaymentId(
    providerPaymentId: string
  ): Promise<Payment | null> {
    return (
      this.items.find(
        (p) => p.toJSON().providerPaymentId === providerPaymentId
      ) ?? null
    );
  }
}
