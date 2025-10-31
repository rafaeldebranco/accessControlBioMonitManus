import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import {
  getAllFacialDevices,
  getFacialDeviceById,
  getAllVideoDevices,
  getVideoDeviceById,
  getAllDoorControls,
  getDoorControlById,
} from "../db";
import { deviceManager } from "../devices/deviceManager";

export const devicesRouter = router({
  // Facial Devices
  facialDevices: router({
    list: protectedProcedure.query(() => getAllFacialDevices()),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getFacialDeviceById(input.id)),
    healthCheck: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const device = await getFacialDeviceById(input.id);
        if (!device) throw new Error("Device not found");

        try {
          deviceManager.registerDevice(device.id, device);
          const isHealthy = await deviceManager
            .getDevice(device.id)
            ?.healthCheck();
          return { success: isHealthy || false };
        } catch (error) {
          console.error("Health check failed:", error);
          return { success: false };
        }
      }),
  }),

  // Video Devices
  videoDevices: router({
    list: protectedProcedure.query(() => getAllVideoDevices()),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getVideoDeviceById(input.id)),
    healthCheck: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const device = await getVideoDeviceById(input.id);
        if (!device) throw new Error("Device not found");

        try {
          deviceManager.registerDevice(device.id, device);
          const isHealthy = await deviceManager
            .getDevice(device.id)
            ?.healthCheck();
          return { success: isHealthy || false };
        } catch (error) {
          console.error("Health check failed:", error);
          return { success: false };
        }
      }),
  }),

  // Door Controls
  doorControls: router({
    list: protectedProcedure.query(() => getAllDoorControls()),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getDoorControlById(input.id)),
    unlock: protectedProcedure
      .input(z.object({ doorControlId: z.number() }))
      .mutation(async ({ input }) => {
        const doorControl = await getDoorControlById(input.doorControlId);
        if (!doorControl) throw new Error("Door control not found");

        const device = await getFacialDeviceById(doorControl.facialDeviceId);
        if (!device) throw new Error("Associated device not found");

        try {
          deviceManager.registerDevice(device.id, device);
          const success = await deviceManager.unlockDoorOnDevice(
            device.id,
            doorControl.relayId || 1
          );
          return { success };
        } catch (error) {
          console.error("Failed to unlock door:", error);
          return { success: false };
        }
      }),
  }),
});
