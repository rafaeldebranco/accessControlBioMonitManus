import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import {
  getAccessLogs,
  getAccessLogsByUserId,
  getVideoEvents,
  getDb,
} from "../db";
import { accessLogs, videoEvents } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const logsRouter = router({
  // Access Logs
  accessLogs: router({
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(100),
          offset: z.number().default(0),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        return getAccessLogs(input.limit, input.offset);
      }),

    getByUser: protectedProcedure
      .input(
        z.object({
          userId: z.number(),
          limit: z.number().default(100),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];

        return getAccessLogsByUserId(input.userId, input.limit);
      }),

    getByDevice: protectedProcedure
      .input(
        z.object({
          deviceId: z.number(),
          limit: z.number().default(100),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];

        return db
          .select()
          .from(accessLogs)
          .where(eq(accessLogs.facialDeviceId, input.deviceId))
          .orderBy(accessLogs.timestamp)
          .limit(input.limit);
      }),

    create: protectedProcedure
      .input(
        z.object({
          userId: z.number().optional(),
          facialDeviceId: z.number(),
          doorControlId: z.number().optional(),
          accessType: z.enum(["granted", "denied", "manual_override"]),
          photoUrl: z.string().optional(),
          confidence: z.number().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const values: any = {
          facialDeviceId: input.facialDeviceId,
          accessType: input.accessType,
          timestamp: new Date(),
        };

        if (input.userId) values.userId = input.userId;
        if (input.doorControlId) values.doorControlId = input.doorControlId;
        if (input.photoUrl) values.photoUrl = input.photoUrl;
        if (input.confidence) values.confidence = parseFloat(input.confidence.toString());
        if (input.notes) values.notes = input.notes;

        await db.insert(accessLogs).values(values);

        return { success: true };
      }),
  }),

  // Video Events
  videoEvents: router({
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(100),
          offset: z.number().default(0),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        return getVideoEvents(input.limit, input.offset);
      }),

    getByDevice: protectedProcedure
      .input(
        z.object({
          deviceId: z.number(),
          limit: z.number().default(100),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];

        return db
          .select()
          .from(videoEvents)
          .where(eq(videoEvents.videoDeviceId, input.deviceId))
          .orderBy(videoEvents.timestamp)
          .limit(input.limit);
      }),

    create: protectedProcedure
      .input(
        z.object({
          videoDeviceId: z.number(),
          eventType: z.enum([
            "motion_detection",
            "recording",
            "alarm",
            "manual_unlock",
          ]),
          recordingUrl: z.string().optional(),
          thumbnailUrl: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const values: any = {
          videoDeviceId: input.videoDeviceId,
          eventType: input.eventType,
          timestamp: new Date(),
        };

        if (input.recordingUrl) values.recordingUrl = input.recordingUrl;
        if (input.thumbnailUrl) values.thumbnailUrl = input.thumbnailUrl;
        if (input.notes) values.notes = input.notes;

        await db.insert(videoEvents).values(values);

        return { success: true };
      }),
  }),
});
