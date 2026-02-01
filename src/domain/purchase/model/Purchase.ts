import {
  InvalidPurchaseRemainingError,
  RequiredFieldError,
} from "../errors/PurchaseErrors";

export enum PurchaseType {
  PAID = "PAID",
  BONUS = "BONUS",
}

export type PurchaseProps = {
  id: string;
  userId: string;
  packageId: string;
  remaining: number;
  type: PurchaseType;
  createdAt: Date;
};

export class Purchase {
  private props: PurchaseProps;

  private constructor(props: PurchaseProps) {
    this.props = props;
    this.validate();
  }

  static create(
    input: Omit<PurchaseProps, "type" | "createdAt"> & {
      type?: PurchaseType;
      createdAt?: Date;
      // eslint-disable-next-line comma-dangle
    }
  ): Purchase {
    const now = new Date();

    return new Purchase({
      ...input,
      type: input.type ?? PurchaseType.PAID,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.userId?.trim()) throw new RequiredFieldError("userId");
    if (!this.props.packageId?.trim())
      throw new RequiredFieldError("packageId");
    if (this.props.remaining < 0)
      throw new InvalidPurchaseRemainingError(this.props.remaining);
  }

  get id(): string {
    return this.props.id;
  }

  get remaining(): number {
    return this.props.remaining;
  }

  consumeOne(): void {
    if (this.props.remaining <= 0)
      throw new InvalidPurchaseRemainingError(this.props.remaining);
    this.props.remaining -= 1;
  }

  toJSON(): PurchaseProps {
    return { ...this.props };
  }
}
