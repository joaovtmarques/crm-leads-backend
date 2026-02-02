export type CreateCheckoutInput = {
  externalReference: string;
  title: string;
  quantity: number;
  unitPriceCents: number;
  payerEmail: string;
  notificationUrl: string;
};

export type CreateCheckoutOutput = {
  preferenceId: string;
  initPoint: string;
};

export type GetPaymentOutput = {
  id: string;
  status:
    | "approved"
    | "rejected"
    | "cancelled"
    | "pending"
    | "in_process"
    | "authorized"
    | "refunded"
    | "charged_back";
  externalReference?: string | null;
};

export interface PaymentGateway {
  createCheckout(input: CreateCheckoutInput): Promise<CreateCheckoutOutput>;
  getPayment(paymentId: string): Promise<GetPaymentOutput>;
}
