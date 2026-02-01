import { RequiredFieldError } from "../errors/SystemErrors";

export type SystemConfigProps = {
  id: string;
  commissionPerLead: number;
  minLeadsForWithdrawal: number;
  emergencyCommission: boolean;
  updatedAt?: Date;
};

export class SystemConfig {
  private props: SystemConfigProps;

  private constructor(props: SystemConfigProps) {
    this.props = props;
    this.validate();
  }

  static create(input: SystemConfigProps): SystemConfig {
    return new SystemConfig(input);
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (this.props.commissionPerLead < 0)
      throw new RequiredFieldError("commissionPerLead");
    if (this.props.minLeadsForWithdrawal < 0)
      throw new RequiredFieldError("minLeadsForWithdrawal");
  }

  toJSON(): SystemConfigProps {
    return { ...this.props };
  }
}
