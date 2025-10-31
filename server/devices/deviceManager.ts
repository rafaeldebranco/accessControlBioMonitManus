/**
 * Device Manager
 * Abstraction layer for managing communication with different device brands
 * Supports: ControlID, Hikvision, Intelbras
 */

import ControlIdClient from "./controlIdClient";
import HikvisionClient from "./hikvisionClient";
import { FacialDevice, VideoDevice } from "../../drizzle/schema";

export type DeviceBrand = "controlid" | "hikvision" | "intelbras";

export interface DeviceClient {
  healthCheck(): Promise<boolean>;
  getEnrolledUsers(): Promise<string[] | number[]>;
  registerUserWithPhoto(
    userId: string | number,
    userName: string,
    photoBase64: string
  ): Promise<boolean>;
  unlockDoor(doorId?: number): Promise<boolean>;
}

/**
 * Factory function to create appropriate device client based on brand
 */
export function createDeviceClient(
  device: FacialDevice | VideoDevice
): DeviceClient {
  const config = {
    ipAddress: device.ipAddress,
    port: device.port || 80,
    username: device.username || undefined,
    password: device.password || undefined,
  };

  switch (device.brand) {
    case "controlid":
      return new ControlIdClient(config);

    case "hikvision":
      return new HikvisionClient(config);

    case "intelbras":
      // Intelbras API is not publicly documented, using mock implementation
      return new IntelbrasClientMock(config);

    default:
      throw new Error(`Unsupported device brand: ${device.brand}`);
  }
}

/**
 * Mock Intelbras Client
 * Placeholder for Intelbras API integration
 * In production, this should be replaced with actual Intelbras SDK/API
 */
class IntelbrasClientMock implements DeviceClient {
  private ipAddress: string;
  private port: number;

  constructor(config: {
    ipAddress: string;
    port?: number;
    username?: string | null;
    password?: string | null;
  }) {
    this.ipAddress = config.ipAddress;
    this.port = config.port || 80;
  }

  async healthCheck(): Promise<boolean> {
    console.log(
      `[Intelbras] Health check for device at ${this.ipAddress}:${this.port}`
    );
    // Mock implementation - in production, implement actual health check
    return true;
  }

  async getEnrolledUsers(): Promise<number[]> {
    console.log(
      `[Intelbras] Getting enrolled users from ${this.ipAddress}:${this.port}`
    );
    // Mock implementation - in production, implement actual API call
    return [];
  }

  async registerUserWithPhoto(
    userId: string | number,
    userName: string,
    photoBase64: string
  ): Promise<boolean> {
    console.log(
      `[Intelbras] Registering user ${userId} (${userName}) on device ${this.ipAddress}:${this.port}`
    );
    // Mock implementation - in production, implement actual API call
    return true;
  }

  async unlockDoor(doorId: number = 1): Promise<boolean> {
    console.log(
      `[Intelbras] Unlocking door ${doorId} on device ${this.ipAddress}:${this.port}`
    );
    // Mock implementation - in production, implement actual API call
    return true;
  }
}

/**
 * Device Manager class for managing multiple devices
 */
export class DeviceManager {
  private clients: Map<number, DeviceClient> = new Map();

  /**
   * Register a device client
   */
  registerDevice(deviceId: number, device: FacialDevice | VideoDevice): void {
    try {
      const client = createDeviceClient(device);
      this.clients.set(deviceId, client);
      console.log(`[DeviceManager] Device ${deviceId} registered`);
    } catch (error) {
      console.error(
        `[DeviceManager] Failed to register device ${deviceId}:`,
        error
      );
    }
  }

  /**
   * Get a device client
   */
  getDevice(deviceId: number): DeviceClient | undefined {
    return this.clients.get(deviceId);
  }

  /**
   * Remove a device client
   */
  unregisterDevice(deviceId: number): void {
    this.clients.delete(deviceId);
    console.log(`[DeviceManager] Device ${deviceId} unregistered`);
  }

  /**
   * Check health of all registered devices
   */
  async checkAllDevicesHealth(): Promise<Map<number, boolean>> {
    const results = new Map<number, boolean>();

    this.clients.forEach((client, deviceId) => {
      (async () => {
        try {
          const isHealthy = await client.healthCheck();
          results.set(deviceId, isHealthy);
        } catch (error) {
          console.error(`[DeviceManager] Health check failed for device ${deviceId}:`, error);
          results.set(deviceId, false);
        }
      })();
    });

    return results;
  }

  /**
   * Register user on a specific device
   */
  async registerUserOnDevice(
    deviceId: number,
    userId: string | number,
    userName: string,
    photoBase64: string
  ): Promise<boolean> {
    const client = this.getDevice(deviceId);
    if (!client) {
      throw new Error(`Device ${deviceId} not found`);
    }

    return client.registerUserWithPhoto(userId, userName, photoBase64);
  }

  /**
   * Unlock door on a specific device
   */
  async unlockDoorOnDevice(
    deviceId: number,
    doorId?: number
  ): Promise<boolean> {
    const client = this.getDevice(deviceId);
    if (!client) {
      throw new Error(`Device ${deviceId} not found`);
    }

    return client.unlockDoor(doorId);
  }

  /**
   * Get enrolled users from a specific device
   */
  async getEnrolledUsersFromDevice(
    deviceId: number
  ): Promise<string[] | number[]> {
    const client = this.getDevice(deviceId);
    if (!client) {
      throw new Error(`Device ${deviceId} not found`);
    }

    return client.getEnrolledUsers();
  }
}

// Global device manager instance
export const deviceManager = new DeviceManager();

export default DeviceManager;
