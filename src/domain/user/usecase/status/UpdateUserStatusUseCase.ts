export type UpdateUserStatusCommand = {
  requesterRole: string;
  userId: string;
  active: boolean;
};

export type UpdateUserStatusResult = {
  id: string;
  active: boolean;
};

export interface UpdateUserStatusUseCase {
  execute(command: UpdateUserStatusCommand): Promise<UpdateUserStatusResult>;
}
