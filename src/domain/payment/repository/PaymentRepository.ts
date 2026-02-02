import { Payment } from "../model/Payment";

export interface PaymentRepository {
  create(payment: Payment): Promise<void>;
  save(payment: Payment): Promise<void>;

  findByExternalReference(externalReference: string): Promise<Payment | null>;
  findByProviderPaymentId(providerPaymentId: string): Promise<Payment | null>;
}
