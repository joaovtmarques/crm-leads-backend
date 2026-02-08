export type UpdatePackageCommand = {
  requesterRole: string;
  packageId: string;

  name?: string;
  leads?: number;
  bonus?: number;
  price?: string; // "19.90"
  order?: number;
  active?: boolean;
  highlight?: boolean;
};

export type UpdatePackageResult = {
  id: string;
};

export interface UpdatePackageUseCase {
  execute(command: UpdatePackageCommand): Promise<UpdatePackageResult>;
}
