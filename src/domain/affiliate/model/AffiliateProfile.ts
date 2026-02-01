import {
  InvalidMoneyAmountError,
  RequiredFieldError,
} from "../errors/AffiliateErrors";

export type AffiliateProfileProps = {
  id: string;
  userId: string;
  balance: number;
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
      "balance" | "approvedLeads" | "createdAt"
      // eslint-disable-next-line comma-dangle
    > & { balance?: number; approvedLeads?: number; createdAt?: Date }
  ): AffiliateProfile {
    const now = new Date();

    return new AffiliateProfile({
      ...input,
      balance: input.balance ?? 0,
      approvedLeads: input.approvedLeads ?? 0,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.userId?.trim()) throw new RequiredFieldError("userId");
    if (this.props.balance < 0)
      throw new InvalidMoneyAmountError(this.props.balance);
    if (this.props.approvedLeads < 0)
      throw new RequiredFieldError("approvedLeads");
  }

  addBalance(amount: number): void {
    if (amount <= 0) throw new InvalidMoneyAmountError(amount);
    this.props.balance += amount;
  }

  incrementApprovedLeads(by: number = 1): void {
    if (by <= 0) throw new RequiredFieldError("by");
    this.props.approvedLeads += by;
  }

  get id(): string {
    return this.props.id;
  }

  get balance(): number {
    return this.props.balance;
  }

  get approvedLeads(): number {
    return this.props.approvedLeads;
  }

  toJSON(): AffiliateProfileProps {
    return { ...this.props };
  }
}
