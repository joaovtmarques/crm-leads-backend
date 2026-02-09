import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authRouter } from "./routes/auth.routes";
import { checkoutRouter } from "./routes/checkout.routes";
import { leadRouter } from "./routes/lead.routes";
import { leadRequestRouter } from "./routes/leadRequest.routes";
import { packageRouter } from "./routes/package.routes";
import { userRouter } from "./routes/user.routes";
import { meRouter } from "./routes/me.routes";
import { adminRouter } from "./routes/admin.routes";
import { affiliateRouter } from "./routes/affiliate.routes";
import { adminPaymentsRouter } from "./routes/adminPayments.routes";
import { withdrawalRouter } from "./routes/withdrawal.routes";

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use("/auth", authRouter);
app.use("/users", userRouter);
app.use("/packages", packageRouter);
app.use("/", checkoutRouter);
app.use("/lead-requests", leadRequestRouter());
app.use("/leads", leadRouter());
app.use("/me", meRouter());
app.use("/admin", adminRouter());
app.use("/affiliates", affiliateRouter());
app.use("/admin/payments", adminPaymentsRouter());
app.use("/withdrawals", withdrawalRouter());

export { app };
