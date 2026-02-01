import {
  RequiredFieldError,
  InvalidMoneyAmountError,
} from "../errors/SystemErrors";

export type SystemConfigProps = {
  id: string;
  commissionPerLeadCents: number;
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

    if (
      !Number.isInteger(this.props.commissionPerLeadCents) ||
      this.props.commissionPerLeadCents < 0
    ) {
      throw new InvalidMoneyAmountError(this.props.commissionPerLeadCents);
    }

    if (this.props.minLeadsForWithdrawal < 0) {
      throw new RequiredFieldError("minLeadsForWithdrawal");
    }
  }

  toJSON(): SystemConfigProps {
    return { ...this.props };
  }
}
