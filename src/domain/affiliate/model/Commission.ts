import {
  InvalidMoneyAmountError,
  RequiredFieldError,
} from "../errors/AffiliateErrors";

export enum CommissionStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export type CommissionProps = {
  id: string;
  affiliateId: string;
  leadId: string;
  valueCents: number;
  status: CommissionStatus;
  approvedAt?: Date;
  approvedBy?: string;
  createdAt: Date;
};

export class Commission {
  private props: CommissionProps;

  private constructor(props: CommissionProps) {
    this.props = props;
    this.validate();
  }

  static create(
    input: Omit<CommissionProps, "status" | "createdAt"> & {
      status?: CommissionStatus;
      createdAt?: Date;
      approvedAt?: Date;
      approvedBy?: string;
    }
  ): Commission {
    const now = new Date();

    return new Commission({
      ...input,
      status: input.status ?? CommissionStatus.PENDING,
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

  approve(adminUserId: string): void {
    if (!adminUserId?.trim()) throw new RequiredFieldError("adminUserId");
    this.props.status = CommissionStatus.APPROVED;
    this.props.approvedAt = new Date();
    this.props.approvedBy = adminUserId;
  }

  reject(adminUserId: string): void {
    if (!adminUserId?.trim()) throw new RequiredFieldError("adminUserId");
    this.props.status = CommissionStatus.REJECTED;
    this.props.approvedAt = new Date();
    this.props.approvedBy = adminUserId;
  }

  get id(): string {
    return this.props.id;
  }

  get status(): CommissionStatus {
    return this.props.status;
  }

  get valueCents(): number {
    return this.props.valueCents;
  }

  toJSON(): CommissionProps {
    return { ...this.props };
  }
}
