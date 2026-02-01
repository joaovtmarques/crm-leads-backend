import {
  InvalidPackageLeadsError,
  RequiredFieldError,
} from "../errors/PackageErrors";

export type PackageProps = {
  id: string;
  name: string;
  leads: number;
  bonus: number;
  totalLeads: number;
  price: number;
  order: number;
  active: boolean;
  highlight: boolean;
  createdAt: Date;
};

export class Package {
  private props: PackageProps;

  private constructor(props: PackageProps) {
    this.props = props;
    this.validate();
  }

  static create(
    input: Omit<PackageProps, "active" | "highlight" | "createdAt"> & {
      active?: boolean;
      highlight?: boolean;
      createdAt?: Date;
      // eslint-disable-next-line comma-dangle
    }
  ): Package {
    const now = new Date();

    return new Package({
      ...input,
      active: input.active ?? true,
      highlight: input.highlight ?? false,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.name?.trim()) throw new RequiredFieldError("name");
    if (this.props.leads < 0)
      throw new InvalidPackageLeadsError("leads", this.props.leads);
    if (this.props.bonus < 0)
      throw new InvalidPackageLeadsError("bonus", this.props.bonus);
    if (this.props.totalLeads !== this.props.leads + this.props.bonus) {
      throw new InvalidPackageLeadsError("totalLeads", this.props.totalLeads);
    }
    if (this.props.price < 0) throw new RequiredFieldError("price");
  }

  get id(): string {
    return this.props.id;
  }

  get totalLeads(): number {
    return this.props.totalLeads;
  }

  toJSON(): PackageProps {
    return { ...this.props };
  }
}
