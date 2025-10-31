/**
 * Hikvision ISAPI Client
 * Handles communication with Hikvision facial recognition terminals and video devices
 * Based on Hikvision Intelligent Security API (ISAPI) documentation
 */

import axios, { AxiosInstance } from "axios";

interface HikvisionConfig {
  ipAddress: string;
  port?: number;
  username?: string;
  password?: string;
}

export class HikvisionClient {
  private baseUrl: string;
  private client: AxiosInstance;
  private username?: string;
  private password?: string;

  constructor(config: HikvisionConfig) {
    const port = config.port || 80;
    this.baseUrl = `http://${config.ipAddress}:${port}`;
    this.username = config.username;
    this.password = config.password;

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      auth: this.username && this.password ? {
        username: this.username,
        password: this.password,
      } : undefined,
    });
  }

  /**
   * Get device information
   */
  async getDeviceInfo(): Promise<Record<string, unknown>> {
    try {
      const response = await this.client.get("/ISAPI/System/deviceInfo");
      return response.data || {};
    } catch (error) {
      console.error("[Hikvision] Failed to get device info:", error);
      throw error;
    }
  }

  /**
   * Get list of facial recognition libraries
   */
  async getFacialLibraries(): Promise<Record<string, unknown>[]> {
    try {
      const response = await this.client.get("/ISAPI/Intelligent/FDLib");
      return response.data?.FDLibList || [];
    } catch (error) {
      console.error("[Hikvision] Failed to get facial libraries:", error);
      throw error;
    }
  }

  /**
   * Register a user with facial biometrics
   */
  async registerUserWithPhoto(
    userId: string,
    userName: string,
    photoBase64: string,
    libraryId: number = 1
  ): Promise<boolean> {
    try {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<FaceRecord>
  <faceLibType>${libraryId}</faceLibType>
  <FDID>${userId}</FDID>
  <name>${userName}</name>
  <faceData>
    <faceImage>
      <imageData>${photoBase64}</imageData>
    </faceImage>
  </faceData>
</FaceRecord>`;

      const response = await this.client.put(
        `/ISAPI/Intelligent/FDLib/${libraryId}/FaceRec/${userId}`,
        xml,
        {
          headers: {
            "Content-Type": "application/xml",
          },
        }
      );

      return response.status === 200;
    } catch (error) {
      console.error("[Hikvision] Failed to register user with photo:", error);
      throw error;
    }
  }

  /**
   * Get list of enrolled users
   */
  async getEnrolledUsers(libraryId: number = 1): Promise<string[]> {
    try {
      const response = await this.client.get(
        `/ISAPI/Intelligent/FDLib/${libraryId}/FaceRec`
      );

      const users = response.data?.FaceRecList || [];
      return users.map((user: Record<string, unknown>) => user.FDID as string);
    } catch (error) {
      console.error("[Hikvision] Failed to get enrolled users:", error);
      throw error;
    }
  }

  /**
   * Get video stream URL for live view
   */
  async getStreamUrl(channelId: number = 1): Promise<string> {
    try {
      const response = await this.client.get(
        `/ISAPI/Streaming/channels/${channelId}/rtspUrl`
      );

      return response.data?.rtspUrl || `rtsp://${this.baseUrl}/stream${channelId}`;
    } catch (error) {
      console.error("[Hikvision] Failed to get stream URL:", error);
      // Return default RTSP URL
      return `rtsp://${this.baseUrl}/stream${channelId}`;
    }
  }

  /**
   * Trigger relay/door unlock
   */
  async unlockDoor(relayId: number = 1): Promise<boolean> {
    try {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<RelayOutput>
  <relayID>${relayId}</relayID>
  <outputType>pulse</outputType>
  <outputDuration>1000</outputDuration>
</RelayOutput>`;

      const response = await this.client.put(
        `/ISAPI/AccessControl/RemoteControl/door/${relayId}/unlock`,
        xml,
        {
          headers: {
            "Content-Type": "application/xml",
          },
        }
      );

      return response.status === 200;
    } catch (error) {
      console.error("[Hikvision] Failed to unlock door:", error);
      throw error;
    }
  }

  /**
   * Get access control events
   */
  async getAccessEvents(
    startTime: Date,
    endTime: Date
  ): Promise<Record<string, unknown>[]> {
    try {
      const response = await this.client.get("/ISAPI/AccessControl/AccessLog", {
        params: {
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
        },
      });

      return response.data?.AccessLogList || [];
    } catch (error) {
      console.error("[Hikvision] Failed to get access events:", error);
      throw error;
    }
  }

  /**
   * Get device capabilities
   */
  async getCapabilities(): Promise<Record<string, unknown>> {
    try {
      const response = await this.client.get("/ISAPI/System/capabilities");
      return response.data || {};
    } catch (error) {
      console.error("[Hikvision] Failed to get capabilities:", error);
      throw error;
    }
  }

  /**
   * Health check - test connection to device
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get("/ISAPI/System/deviceInfo", {
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      console.error("[Hikvision] Health check failed:", error);
      return false;
    }
  }
}

export default HikvisionClient;
