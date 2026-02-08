import type { PrismaClient } from "@prisma/client";
import type {
  AdminDashboardCounts,
  AdminDashboardRepository,
} from "@/domain/admin/repository/AdminDashboardRepository";

export class PrismaAdminDashboardRepository implements AdminDashboardRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getCounts(): Promise<AdminDashboardCounts> {
    const [
      usersTotal,
      usersAdmins,
      usersConsultants,
      usersAffiliates,
      usersActive,
      usersInactive,

      leadsTotal,
      leadsAvailable,
      leadsRequested,
      leadsConsumed,

      leadRequestsTotal,
      leadRequestsPending,
      leadRequestsInReview,
      leadRequestsApproved,
      leadRequestsRejected,

      paymentsTotal,
      paymentsPending,
      paymentsApproved,
      paymentsRejected,
      paymentsCancelled,

      packagesTotal,
      packagesActive,
      packagesInactive,
    ] = await this.prisma.$transaction([
      // Users
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: "ADMIN" } }),
      this.prisma.user.count({ where: { role: "CONSULTANT" } }),
      this.prisma.user.count({ where: { role: "AFFILIATE" } }),
      this.prisma.user.count({ where: { active: true } }),
      this.prisma.user.count({ where: { active: false } }),

      // Leads
      this.prisma.lead.count(),
      this.prisma.lead.count({ where: { availability: "AVAILABLE" } }),
      this.prisma.lead.count({ where: { availability: "REQUESTED" } }),
      this.prisma.lead.count({ where: { availability: "CONSUMED" } }),

      // Lead Requests
      this.prisma.leadRequest.count(),
      this.prisma.leadRequest.count({ where: { status: "PENDING" } }),
      this.prisma.leadRequest.count({ where: { status: "IN_REVIEW" } }),
      this.prisma.leadRequest.count({ where: { status: "APPROVED" } }),
      this.prisma.leadRequest.count({ where: { status: "REJECTED" } }),

      // Payments
      this.prisma.payment.count(),
      this.prisma.payment.count({ where: { status: "PENDING" } }),
      this.prisma.payment.count({ where: { status: "APPROVED" } }),
      this.prisma.payment.count({ where: { status: "REJECTED" } }),
      this.prisma.payment.count({ where: { status: "CANCELLED" } }),

      // Packages
      this.prisma.package.count(),
      this.prisma.package.count({ where: { active: true } }),
      this.prisma.package.count({ where: { active: false } }),
    ]);

    return {
      users: {
        total: usersTotal,
        admins: usersAdmins,
        consultants: usersConsultants,
        affiliates: usersAffiliates,
        active: usersActive,
        inactive: usersInactive,
      },
      leads: {
        total: leadsTotal,
        available: leadsAvailable,
        requested: leadsRequested,
        consumed: leadsConsumed,
      },
      leadRequests: {
        total: leadRequestsTotal,
        pending: leadRequestsPending,
        inReview: leadRequestsInReview,
        approved: leadRequestsApproved,
        rejected: leadRequestsRejected,
        open: leadRequestsPending + leadRequestsInReview,
      },
      payments: {
        total: paymentsTotal,
        pending: paymentsPending,
        approved: paymentsApproved,
        rejected: paymentsRejected,
        cancelled: paymentsCancelled,
      },
      packages: {
        total: packagesTotal,
        active: packagesActive,
        inactive: packagesInactive,
      },
    };
  }
}
