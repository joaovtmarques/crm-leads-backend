export interface ConsultantProfileRepository {
  findIdByUserId(userId: string): Promise<string | null>;
  findUserIdById(id: string): Promise<string | null>;
}
