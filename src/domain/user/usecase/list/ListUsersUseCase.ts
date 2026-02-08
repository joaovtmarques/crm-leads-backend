export type ListUsersCommand = {
  requesterRole: string;
  role?: string;
  active?: boolean;
  q?: string;
  page?: number;
  pageSize?: number;
};

export type ListUsersItem = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  active: boolean;
  credits: number;
  createdAt: string;
};

export type ListUsersResult = {
  page: number;
  pageSize: number;
  total: number;
  items: ListUsersItem[];
};

export interface ListUsersUseCase {
  execute(command: ListUsersCommand): Promise<ListUsersResult>;
}
