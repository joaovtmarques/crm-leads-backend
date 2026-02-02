/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  MercadoPagoConfig,
  Preference,
  Payment as MpPayment,
} from "mercadopago";
import type {
  PaymentGateway,
  CreateCheckoutInput,
  CreateCheckoutOutput,
  GetPaymentOutput,
} from "@/domain/payment/gateway/PaymentGateway";

export class MercadoPagoGateway implements PaymentGateway {
  private readonly preference: Preference;
  private readonly payment: MpPayment;

  constructor() {
    const accessToken = process.env.MP_ACCESS_TOKEN ?? "";
    if (!accessToken) throw new Error("MP_ACCESS_TOKEN is required.");

    const client = new MercadoPagoConfig({
      accessToken,
      options: { timeout: 5000 },
    });

    this.preference = new Preference(client);
    this.payment = new MpPayment(client);
  }

  async createCheckout(
    input: CreateCheckoutInput
  ): Promise<CreateCheckoutOutput> {
    const body: any = {
      external_reference: input.externalReference,
      payer: { email: input.payerEmail },
      items: [
        {
          title: input.title,
          quantity: input.quantity,
          unit_price: Number((input.unitPriceCents / 100).toFixed(2)),
        },
      ],
    };

    if (input.notificationUrl) {
      body.notification_url = input.notificationUrl;
    }

    const result: any = await this.preference.create({ body });

    return {
      preferenceId: String(result.id),
      initPoint: String(result.init_point),
    };
  }

  async getPayment(paymentId: string): Promise<GetPaymentOutput> {
    const result: any = await this.payment.get({ id: paymentId });

    return {
      id: String(result.id),
      status: result.status,
      externalReference: result.external_reference,
    };
  }
}
