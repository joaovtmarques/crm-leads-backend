import type { Response } from "express";
import type { UserContextRequest } from "../types/UserContextRequest";
import type { CreateCheckoutUseCase } from "@/domain/payment/usecase/createCheckout/CreateCheckoutUseCase";

export class CheckoutController {
  constructor(private readonly createCheckoutUseCase: CreateCheckoutUseCase) {}

  create = async (
    req: UserContextRequest,
    res: Response
  ): Promise<Response> => {
    const pkgId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;
    const user = req.currentUser!;

    const result = await this.createCheckoutUseCase.execute({
      userId: user.id,
      userEmail: user.email,
      packageId: pkgId,
    });

    return res.status(200).json(result);
  };
}
