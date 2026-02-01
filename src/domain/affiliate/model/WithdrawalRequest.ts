import {
  InvalidMoneyAmountError,
  RequiredFieldError,
} from "../errors/AffiliateErrors";

export enum WithdrawalStatus {
  PENDING = "PENDING",
  AWAITING_PAYMENT = "AWAITING_PAYMENT",
  PAID = "PAID",
  REJECTED = "REJECTED",
}

export type WithdrawalRequestProps = {
  id: string;
  affiliateId: string;
  amountCents: number;
  status: WithdrawalStatus;
  createdAt: Date;
  updatedAt?: Date;
};

export class WithdrawalRequest {
  private props: WithdrawalRequestProps;

  private constructor(props: WithdrawalRequestProps) {
    this.props = props;
    this.validate();
  }

  static create(
    input: Omit<WithdrawalRequestProps, "status" | "createdAt"> & {
      status?: WithdrawalStatus;
      createdAt?: Date;
      // eslint-disable-next-line comma-dangle
    }
  ): WithdrawalRequest {
    const now = new Date();

    return new WithdrawalRequest({
      ...input,
      status: input.status ?? WithdrawalStatus.PENDING,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.affiliateId?.trim())
      throw new RequiredFieldError("affiliateId");

    if (
      !Number.isInteger(this.props.amountCents) ||
      this.props.amountCents <= 0
    ) {
      throw new InvalidMoneyAmountError(this.props.amountCents);
    }
  }

  markAwaitingPayment(): void {
    this.props.status = WithdrawalStatus.AWAITING_PAYMENT;
  }

  markPaid(): void {
    this.props.status = WithdrawalStatus.PAID;
  }

  markRejected(): void {
    this.props.status = WithdrawalStatus.REJECTED;
  }

  toJSON(): WithdrawalRequestProps {
    return { ...this.props };
  }
}
