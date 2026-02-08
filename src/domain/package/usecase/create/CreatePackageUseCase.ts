export type CreatePackageCommand = {
  requesterRole: string;
  name: string;
  leads: number;
  bonus: number;
  price: string; // "19.90"
  order: number;
  active?: boolean;
  highlight?: boolean;
};

export type CreatePackageResult = {
  id: string;
};

export interface CreatePackageUseCase {
  execute(command: CreatePackageCommand): Promise<CreatePackageResult>;
}
