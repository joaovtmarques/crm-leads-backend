import type { PaymentProvider } from "../enums/PaymentProvider";
import type { PaymentStatus } from "../enums/PaymentStatus";

export type PaymentProps = {
  id: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  userId: string;
  packageId: string;
  amountCents: number;
  externalReference: string;
  providerPreferenceId?: string | null;
  providerPaymentId?: string | null;
  createdAt: Date;
  updatedAt?: Date;
};

export class Payment {
  private props: PaymentProps;

  private constructor(props: PaymentProps) {
    this.props = props;
  }

  static create(
    input: Omit<PaymentProps, "status" | "createdAt"> & {
      status?: PaymentStatus;
      createdAt?: Date;
    }
  ) {
    const now = new Date();

    return new Payment({
      ...input,
      status: input.status ?? "PENDING",
      createdAt: input.createdAt ?? now,
    });
  }

  get id() {
    return this.props.id;
  }

  get status() {
    return this.props.status;
  }

  get userId() {
    return this.props.userId;
  }

  get packageId() {
    return this.props.packageId;
  }

  get amountCents() {
    return this.props.amountCents;
  }

  get externalReference() {
    return this.props.externalReference;
  }

  approve(providerPaymentId: string) {
    this.props.status = "APPROVED";
    this.props.providerPaymentId = providerPaymentId;
  }

  reject(providerPaymentId?: string) {
    this.props.status = "REJECTED";
    this.props.providerPaymentId =
      providerPaymentId ?? this.props.providerPaymentId;
  }

  cancel() {
    this.props.status = "CANCELLED";
  }

  setPreferenceId(preferenceId: string) {
    this.props.providerPreferenceId = preferenceId;
  }

  toJSON(): PaymentProps {
    return { ...this.props };
  }
}
