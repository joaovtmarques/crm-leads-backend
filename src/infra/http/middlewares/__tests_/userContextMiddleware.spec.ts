/* eslint-disable @typescript-eslint/no-explicit-any */
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

import { UserRole } from "@/domain/user/enums/UserRole";
import { User } from "@/domain/user/model/User";
import { InMemoryUserRepository } from "@/domain/user/usecase/__tests__/ImMemoryUserRepository";
import { authMiddleware } from "../authMiddleware";
import { createUserContextMiddleware } from "../userContextMiddleware";

describe("userContextMiddleware", () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = "test-secret";
  });

  function createApp(userRepository: InMemoryUserRepository) {
    const app = express();

    app.get(
      "/me",
      authMiddleware,
      createUserContextMiddleware(userRepository),
      (req: any, res) => {
        res.status(200).json({
          id: req.currentUser.id,
          email: req.currentUser.email,
        });
      }
    );

    return app;
  }

  function tokenFor(userId: string, role: UserRole) {
    return jwt.sign({ sub: userId, role }, process.env.JWT_ACCESS_SECRET!, {
      expiresIn: "15m",
    });
  }

  it("should attach currentUser when authenticated and active", async () => {
    const repo = new InMemoryUserRepository();
    const user = User.create({
      id: "u1",
      name: "User",
      email: "user@test.com",
      password: "hash",
      phone: "11999999999",
      role: UserRole.ADMIN,
      credits: 0,
    });
    await repo.create(user);

    const app = createApp(repo);
    const token = tokenFor("u1", UserRole.ADMIN);

    const res = await request(app)
      .get("/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe("user@test.com");
  });

  it("should block when user does not exist", async () => {
    const repo = new InMemoryUserRepository();
    const app = createApp(repo);
    const token = tokenFor("missing", UserRole.ADMIN);

    const res = await request(app)
      .get("/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(401);
  });

  it("should block when user is inactive", async () => {
    const repo = new InMemoryUserRepository();
    const user = User.create({
      id: "u2",
      name: "Inactive",
      email: "inactive@test.com",
      password: "hash",
      phone: "11999999999",
      role: UserRole.ADMIN,
      active: false,
      credits: 0,
    });
    await repo.create(user);

    const app = createApp(repo);
    const token = tokenFor("u2", UserRole.ADMIN);

    const res = await request(app)
      .get("/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(401);
  });
});
