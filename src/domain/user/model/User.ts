import {
  RequiredFieldError,
  InsufficientCreditsError,
  InvalidCreditAmountError,
} from "../errors/UserErrors";

export enum UserRole {
  ADMIN = "ADMIN",
  CONSULTANT = "CONSULTANT",
  AFFILIATE = "AFFILIATE",
}

export type UserProps = {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  cpf?: string | null;
  company?: string | null;
  role: UserRole;
  active: boolean;
  credits: number;
  createdAt: Date;
  updatedAt?: Date;
};

export class User {
  private props: UserProps;

  private constructor(props: UserProps) {
    this.props = props;
    this.validate();
  }

  static create(
    input: Omit<UserProps, "active" | "credits" | "createdAt"> & {
      active?: boolean;
      credits?: number;
      createdAt?: Date;
      // eslint-disable-next-line comma-dangle
    }
  ): User {
    const now = new Date();

    return new User({
      ...input,
      active: input.active ?? true,
      credits: input.credits ?? 0,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.name?.trim()) throw new RequiredFieldError("name");
    if (!this.props.email?.trim()) throw new RequiredFieldError("email");
    if (!this.props.password?.trim()) throw new RequiredFieldError("password");
    if (!this.props.phone?.trim()) throw new RequiredFieldError("phone");
    if (!this.props.role) throw new RequiredFieldError("role");

    if (this.props.credits < 0) {
      throw new InvalidCreditAmountError(this.props.credits);
    }
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get email(): string {
    return this.props.email;
  }

  get password(): string {
    return this.props.password;
  }

  get phone(): string {
    return this.props.phone;
  }

  get cpf(): string | null | undefined {
    return this.props.cpf;
  }

  get company(): string | null | undefined {
    return this.props.company;
  }

  get role(): UserRole {
    return this.props.role;
  }

  get active(): boolean {
    return this.props.active;
  }

  get credits(): number {
    return this.props.credits;
  }

  activate(): void {
    this.props.active = true;
  }

  deactivate(): void {
    this.props.active = false;
  }

  addCredits(amount: number): void {
    if (amount <= 0) throw new InvalidCreditAmountError(amount);
    this.props.credits += amount;
  }

  deductCredits(amount: number): void {
    if (amount <= 0) throw new InvalidCreditAmountError(amount);
    if (this.props.credits < amount) throw new InsufficientCreditsError();
    this.props.credits -= amount;
  }

  toJSON(): UserProps {
    return { ...this.props };
  }
}
