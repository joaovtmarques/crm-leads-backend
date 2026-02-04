export interface ConsultantProfileRepository {
  findIdByUserId(userId: string): Promise<string | null>;
}
