export type ListMyLeadsCommand = {
  userId: string;
  page?: number;
  pageSize?: number;
};

export type ListMyLeadsItem = {
  id: string;
  name: string;
  phone: string;
  vehiclePlate: string;
  vehicleType: string;
  city: string;
  state: string;
  createdAt: string;
};

export type ListMyLeadsResult = {
  page: number;
  pageSize: number;
  total: number;
  leads: ListMyLeadsItem[];
};

export interface ListMyLeadsUseCase {
  execute(command: ListMyLeadsCommand): Promise<ListMyLeadsResult>;
}
