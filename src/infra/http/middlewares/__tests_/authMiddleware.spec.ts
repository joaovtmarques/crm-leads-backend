import request from "supertest";
import { createTestApp, generateTestToken } from "../../__tests__/testApp";

describe("authMiddleware", () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = "test-secret";
  });

  it("should block request without authorization header", async () => {
    const app = createTestApp();

    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Token de acesso não informado.");
  });

  it("should block request with invalid token", async () => {
    const app = createTestApp();

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Token de acesso inválido ou expirado.");
  });

  it("should allow request with valid token", async () => {
    const app = createTestApp();

    const token = generateTestToken({
      sub: "user-1",
      role: "ADMIN",
    });

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.userId).toBe("user-1");
    expect(response.body.role).toBe("ADMIN");
  });
});
