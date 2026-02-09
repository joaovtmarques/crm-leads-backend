import {
  InvalidMoneyAmountError,
  RequiredFieldError,
} from "../errors/AffiliateErrors";

export type AffiliateProfileProps = {
  id: string;
  userId: string;
  balanceCents: number;
  approvedLeads: number;
  createdAt: Date;
};

export class AffiliateProfile {
  private props: AffiliateProfileProps;

  private constructor(props: AffiliateProfileProps) {
    this.props = props;
    this.validate();
  }

  static create(
    input: Omit<
      AffiliateProfileProps,
      "balanceCents" | "approvedLeads" | "createdAt"
    > & { balanceCents?: number; approvedLeads?: number; createdAt?: Date }
  ): AffiliateProfile {
    const now = new Date();

    return new AffiliateProfile({
      ...input,
      balanceCents: input.balanceCents ?? 0,
      approvedLeads: input.approvedLeads ?? 0,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.userId?.trim()) throw new RequiredFieldError("userId");
    if (this.props.balanceCents < 0)
      throw new InvalidMoneyAmountError(this.props.balanceCents);
    if (this.props.approvedLeads < 0)
      throw new RequiredFieldError("approvedLeads");
  }

  addBalanceCents(amountCents: number): void {
    if (!Number.isInteger(amountCents) || amountCents <= 0)
      throw new InvalidMoneyAmountError(amountCents);
    this.props.balanceCents += amountCents;
  }

  incrementApprovedLeads(by: number = 1): void {
    if (by <= 0) throw new RequiredFieldError("by");
    this.props.approvedLeads += by;
  }

  debitBalanceCents(amountCents: number): void {
    if (!Number.isInteger(amountCents) || amountCents <= 0)
      throw new InvalidMoneyAmountError(amountCents);

    if (this.props.balanceCents < amountCents)
      throw new InvalidMoneyAmountError(amountCents);

    this.props.balanceCents -= amountCents;
  }

  get id(): string {
    return this.props.id;
  }

  get balanceCents(): number {
    return this.props.balanceCents;
  }

  get approvedLeads(): number {
    return this.props.approvedLeads;
  }

  toJSON(): AffiliateProfileProps {
    return { ...this.props };
  }
}
