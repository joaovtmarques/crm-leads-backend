import request from "supertest";

import type { ListPackagesUseCase } from "@/domain/package/usecase/list/ListPackagesUseCase";
import { UserRole } from "@/domain/user/enums/UserRole";
import { User } from "@/domain/user/model/User";
import type { UserRepository } from "@/domain/user/repository/UserRepository";
import { createTestApp, generateTestToken } from "../../__tests__/testApp";
import { createPackageRouter } from "../package.routes";
import type {
  UpdatePackageResult,
  UpdatePackageUseCase,
} from "@/domain/package/usecase/update/UpdatePackageUseCase";
import type {
  CreatePackageResult,
  CreatePackageUseCase,
} from "@/domain/package/usecase/create/CreatePackageUseCase";

describe("GET /packages", () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = "test-secret";
  });

  function setup(deps: {
    listPackagesUseCase: ListPackagesUseCase;
    userRepository: UserRepository;
    updatePackageUseCase: UpdatePackageUseCase;
    createPackageUseCase: CreatePackageUseCase;
  }) {
    const app = createTestApp();

    app.use("/packages", createPackageRouter(deps));

    return app;
  }

  it("should return 401 when not authenticated", async () => {
    const app = setup({
      listPackagesUseCase: {
        execute: async () => ({ packages: [] }),
      },
      userRepository: {
        create: async () => undefined,
        save: async () => undefined,
        findById: async () => null,
        findByEmail: async () => null,
        existsByEmail: async () => false,
        list: async () => ({ total: 0, rows: [] }),
        updateActive: async () => undefined,
      },
      updatePackageUseCase: {
        execute: async () => ({}) as UpdatePackageResult,
      },
      createPackageUseCase: {
        execute: async () => ({}) as CreatePackageResult,
      },
    });

    const res = await request(app).get("/packages");

    expect(res.status).toBe(401);
  });

  it("should return packages when authenticated and user is active", async () => {
    const listPackagesUseCase: ListPackagesUseCase = {
      execute: async () => ({
        packages: [
          {
            id: "p1",
            name: "Basic",
            totalLeads: 10,
            priceCents: 1000,
            pricePerLeadCents: 100,
            highlight: false,
          },
        ],
      }),
    };

    const activeUser = User.create({
      id: "u1",
      name: "User",
      email: "user@test.com",
      password: "hash",
      phone: "11999999999",
      role: UserRole.CONSULTANT,
      credits: 0,
    });

    const app = setup({
      listPackagesUseCase,
      userRepository: {
        create: async () => undefined,
        save: async () => undefined,
        findById: async (id) => (id === "u1" ? activeUser : null),
        findByEmail: async () => null,
        existsByEmail: async () => false,
        list: async () => ({ total: 0, rows: [] }),
        updateActive: async () => undefined,
      },
      updatePackageUseCase: {
        execute: async () => ({}) as UpdatePackageResult,
      },
      createPackageUseCase: {
        execute: async () => ({}) as CreatePackageResult,
      },
    });

    const token = generateTestToken({
      sub: "u1",
      role: UserRole.CONSULTANT,
    });

    const res = await request(app)
      .get("/packages")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.packages).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "pkg1",
          name: "Basic",
          priceCents: 1000,
        }),
      ])
    );

    expect(res.body.packages[0].priceCents).toBe(1000);
  });
});
