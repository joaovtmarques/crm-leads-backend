import {
  InvalidMoneyAmountError,
  RequiredFieldError,
} from "../errors/AffiliateErrors";

export type CommissionProps = {
  id: string;
  affiliateId: string;
  leadId: string;
  valueCents: number;
  createdAt: Date;
};

export class Commission {
  private props: CommissionProps;

  private constructor(props: CommissionProps) {
    this.props = props;
    this.validate();
  }

  static create(
    // eslint-disable-next-line comma-dangle
    input: Omit<CommissionProps, "createdAt"> & { createdAt?: Date }
  ): Commission {
    const now = new Date();

    return new Commission({
      ...input,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.affiliateId?.trim())
      throw new RequiredFieldError("affiliateId");
    if (!this.props.leadId?.trim()) throw new RequiredFieldError("leadId");

    if (
      !Number.isInteger(this.props.valueCents) ||
      this.props.valueCents <= 0
    ) {
      throw new InvalidMoneyAmountError(this.props.valueCents);
    }
  }

  toJSON(): CommissionProps {
    return { ...this.props };
  }
}
