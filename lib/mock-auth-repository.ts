import type { AuthRepository } from "./auth-repository";

const MOCK_USERNAME = "admin";
const MOCK_PASSWORD = "asdeyapi1234";

export class MockAuthRepository implements AuthRepository {
  async checkLogin(username: string, password: string) {
    return username === MOCK_USERNAME && password === MOCK_PASSWORD;
  }
}
