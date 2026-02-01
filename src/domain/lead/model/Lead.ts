import { RequiredFieldError } from "../errors/LeadErrors";

export enum LeadStatus {
  NEW = "NEW",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  CONVERTED = "CONVERTED",
}

export type LeadProps = {
  id: string;
  name: string;
  email?: string | null;
  phone: string;
  vehiclePlate: string;
  vehicleBrand?: string | null;
  vehicleModel?: string | null;
  vehicleYear?: number | null;
  vehicleType: string;
  city: string;
  state: string;
  notes?: string | null;
  urgent: boolean;
  status: LeadStatus;

  consultantId?: string | null;
  affiliateId?: string | null;
  consumedById?: string | null;

  createdAt: Date;
  updatedAt?: Date;
};

export class Lead {
  private props: LeadProps;

  private constructor(props: LeadProps) {
    this.props = props;
    this.validate();
  }

  static create(
    input: Omit<LeadProps, "urgent" | "status" | "createdAt"> & {
      urgent?: boolean;
      status?: LeadStatus;
      createdAt?: Date;
      // eslint-disable-next-line comma-dangle
    }
  ): Lead {
    const now = new Date();

    return new Lead({
      ...input,
      urgent: input.urgent ?? false,
      status: input.status ?? LeadStatus.NEW,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.name?.trim()) throw new RequiredFieldError("name");
    if (!this.props.phone?.trim()) throw new RequiredFieldError("phone");
    if (!this.props.vehiclePlate?.trim())
      throw new RequiredFieldError("vehiclePlate");
    if (!this.props.vehicleType?.trim())
      throw new RequiredFieldError("vehicleType");
    if (!this.props.city?.trim()) throw new RequiredFieldError("city");
    if (!this.props.state?.trim()) throw new RequiredFieldError("state");
  }

  get id(): string {
    return this.props.id;
  }

  get status(): LeadStatus {
    return this.props.status;
  }

  markApproved(): void {
    this.props.status = LeadStatus.APPROVED;
  }

  markRejected(): void {
    this.props.status = LeadStatus.REJECTED;
  }

  markConverted(): void {
    this.props.status = LeadStatus.CONVERTED;
  }

  consumeBy(userId: string): void {
    if (!userId?.trim()) throw new RequiredFieldError("consumedById");
    this.props.consumedById = userId;
  }

  assignConsultant(consultantProfileId: string): void {
    if (!consultantProfileId?.trim())
      throw new RequiredFieldError("consultantId");
    this.props.consultantId = consultantProfileId;
  }

  assignAffiliate(affiliateProfileId: string): void {
    if (!affiliateProfileId?.trim())
      throw new RequiredFieldError("affiliateId");
    this.props.affiliateId = affiliateProfileId;
  }

  toJSON(): LeadProps {
    return { ...this.props };
  }
}
