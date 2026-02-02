/* eslint-disable @typescript-eslint/no-unused-vars */
import type {
  PaymentGateway,
  CreateCheckoutInput,
  CreateCheckoutOutput,
  GetPaymentOutput,
} from "@/domain/payment/gateway/PaymentGateway";

export class FakePaymentGateway implements PaymentGateway {
  private payments = new Map<string, GetPaymentOutput>();

  setPayment(payment: GetPaymentOutput) {
    this.payments.set(payment.id, payment);
  }

  async createCheckout(
    _input: CreateCheckoutInput
  ): Promise<CreateCheckoutOutput> {
    return {
      preferenceId: "pref_123",
      initPoint: "https://mercadopago.test/checkout/123",
    };
  }

  async getPayment(paymentId: string): Promise<GetPaymentOutput> {
    const p = this.payments.get(paymentId);
    if (!p) {
      return { id: paymentId, status: "pending", externalReference: null };
    }
    return p;
  }
}
