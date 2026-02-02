import type { HandleWebhookUseCase } from "@/domain/payment/usecase/handleWebhook/HandleWebhookUseCase";
import type { Request, Response } from "express";

export class MercadoPagoWebhookController {
  constructor(private readonly handleWebhookUseCase: HandleWebhookUseCase) {}

  handle = async (req: Request, res: Response): Promise<Response> => {
    try {
      const paymentId = req.body?.data?.id;

      if (!paymentId) {
        return res.sendStatus(200);
      }

      await this.handleWebhookUseCase.execute({
        provider: "MERCADOPAGO",
        paymentId: String(paymentId),
      });

      return res.sendStatus(204);
    } catch (error) {
      console.error("[MercadoPagoWebhook]", error);
      return res.sendStatus(200);
    }
  };
}
