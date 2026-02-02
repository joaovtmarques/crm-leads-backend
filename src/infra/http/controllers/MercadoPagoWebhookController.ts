import type { HandleWebhookUseCase } from "@/domain/payment/usecase/handleWebhook/HandleWebhookUseCase";
import type { Request, Response } from "express";

export class MercadoPagoWebhookController {
  constructor(private readonly handleWebhookUseCase: HandleWebhookUseCase) {}

  handle = async (req: Request, res: Response): Promise<Response> => {
    const paymentId = req.body?.data?.id;

    if (!paymentId) {
      return res.status(400).json({
        message: "Payload inválido.",
      });
    }

    await this.handleWebhookUseCase.execute({
      provider: "MERCADOPAGO",
      paymentId: String(paymentId),
    });

    // MercadoPago espera 200 rápido
    return res.status(200).json({ ok: true });
  };
}
