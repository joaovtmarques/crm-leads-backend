import { RequiredFieldError } from "../errors/ConsultantErrors";

export type ConsultantProfileProps = {
  id: string;
  userId: string;
  city?: string | null;
  state?: string | null;
  createdAt: Date;
};

export class ConsultantProfile {
  private props: ConsultantProfileProps;

  private constructor(props: ConsultantProfileProps) {
    this.props = props;
    this.validate();
  }

  static create(
    // eslint-disable-next-line comma-dangle
    input: Omit<ConsultantProfileProps, "createdAt"> & { createdAt?: Date }
  ): ConsultantProfile {
    const now = new Date();

    return new ConsultantProfile({
      ...input,
      createdAt: input.createdAt ?? now,
    });
  }

  private validate(): void {
    if (!this.props.id) throw new RequiredFieldError("id");
    if (!this.props.userId?.trim()) throw new RequiredFieldError("userId");
  }

  toJSON(): ConsultantProfileProps {
    return { ...this.props };
  }
}
