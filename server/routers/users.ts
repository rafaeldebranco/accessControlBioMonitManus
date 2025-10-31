import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import {
  getAllUsers,
  getUserBiometricsByUserId,
  getDb,
  upsertUser,
} from "../db";
import { users, userBiometrics } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { deviceManager } from "../devices/deviceManager";

export const usersRouter = router({
  list: protectedProcedure.query(() => getAllUsers()),

  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      const result = await db
        .select()
        .from(users)
        .where(eq(users.id, input.id))
        .limit(1);

      return result.length > 0 ? result[0] : null;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        photoUrl: z.string().optional(),
        role: z.enum(["user", "admin", "operator"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Only admins can update other users
      if (ctx.user?.role !== "admin" && ctx.user?.id !== input.id) {
        throw new Error("Unauthorized");
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(users)
        .set({
          name: input.name,
          email: input.email,
          photoUrl: input.photoUrl,
          role: input.role,
          updatedAt: new Date(),
        })
        .where(eq(users.id, input.id));

      return { success: true };
    }),

  // Biometrics Management
  biometrics: router({
    list: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => getUserBiometricsByUserId(input.userId)),

    enroll: protectedProcedure
      .input(
        z.object({
          userId: z.number(),
          facialDeviceId: z.number(),
          photoBase64: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Users can only enroll themselves, admins can enroll anyone
        if (ctx.user?.role !== "admin" && ctx.user?.id !== input.userId) {
          throw new Error("Unauthorized");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        try {
          // Get user and device info
          const userResult = await db
            .select()
            .from(users)
            .where(eq(users.id, input.userId))
            .limit(1);

          if (userResult.length === 0) throw new Error("User not found");

          const user = userResult[0];

          // Register user on device
          deviceManager.registerDevice(input.facialDeviceId, {
            id: input.facialDeviceId,
            name: "",
            brand: "controlid",
            model: "",
            ipAddress: "",
            port: 80,
            username: null,
            password: null,
            serialNumber: null,
            location: null,
            isActive: true,
            lastHealthCheck: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          } as any);

          const success = await deviceManager.registerUserOnDevice(
            input.facialDeviceId,
            input.userId,
            user.name || `User ${input.userId}`,
            input.photoBase64
          );

          if (success) {
            // Save biometric record
            await db.insert(userBiometrics).values({
              userId: input.userId,
              facialDeviceId: input.facialDeviceId,
              photoUrl: input.photoBase64,
              enrollmentStatus: "enrolled",
              enrollmentDate: new Date(),
            });
          }

          return { success };
        } catch (error) {
          console.error("Enrollment failed:", error);
          throw error;
        }
      }),

    delete: protectedProcedure
      .input(z.object({ biometricId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }

        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .delete(userBiometrics)
          .where(eq(userBiometrics.id, input.biometricId));

        return { success: true };
      }),
  }),
});
