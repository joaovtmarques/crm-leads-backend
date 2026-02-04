export interface UserCreditsRepository {
  decrementCredits(userId: string, amount: number): Promise<void>;
  getCredits(userId: string): Promise<number>;
}
