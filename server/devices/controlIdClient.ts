/**
 * ControlID API Client
 * Handles communication with ControlID facial recognition devices
 * Based on ControlID Access API documentation
 */

import axios, { AxiosInstance } from "axios";

interface ControlIdConfig {
  ipAddress: string;
  port?: number;
  username?: string;
  password?: string;
}

interface ControlIdSession {
  sessionId: string;
  expiresAt: number;
}

export class ControlIdClient {
  private baseUrl: string;
  private client: AxiosInstance;
  private session: ControlIdSession | null = null;
  private username?: string;
  private password?: string;

  constructor(config: ControlIdConfig) {
    const port = config.port || 80;
    this.baseUrl = `http://${config.ipAddress}:${port}`;
    this.username = config.username;
    this.password = config.password;

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
    });
  }

  /**
   * Login to the device and establish a session
   */
  async login(): Promise<string> {
    try {
      const response = await this.client.post("/login.fcgi", {
        username: this.username || "admin",
        password: this.password || "admin",
      });

      if (response.data && response.data.session) {
        this.session = {
          sessionId: response.data.session,
          expiresAt: Date.now() + 3600000, // 1 hour
        };
        return this.session.sessionId;
      }

      throw new Error("No session returned from login");
    } catch (error) {
      console.error("[ControlID] Login failed:", error);
      throw error;
    }
  }

  /**
   * Ensure session is valid, login if needed
   */
  private async ensureSession(): Promise<string> {
    if (
      !this.session ||
      this.session.expiresAt < Date.now()
    ) {
      return this.login();
    }
    return this.session.sessionId;
  }

  /**
   * Register a user with facial biometrics
   */
  async registerUserWithPhoto(
    userId: number,
    userName: string,
    photoBase64: string
  ): Promise<boolean> {
    try {
      const session = await this.ensureSession();

      const response = await this.client.post(
        `/user_add_image.fcgi?session=${session}`,
        {
          user_id: userId,
          user_name: userName,
          image: photoBase64,
        }
      );

      return response.status === 200;
    } catch (error) {
      console.error("[ControlID] Failed to register user with photo:", error);
      throw error;
    }
  }

  /**
   * Get list of users with facial biometrics enrolled
   */
  async getEnrolledUsers(): Promise<number[]> {
    try {
      const session = await this.ensureSession();

      const response = await this.client.get(
        `/user_list_images.fcgi?session=${session}`
      );

      return response.data?.user_ids || [];
    } catch (error) {
      console.error("[ControlID] Failed to get enrolled users:", error);
      throw error;
    }
  }

  /**
   * Trigger door unlock
   */
  async unlockDoor(doorId: number = 1): Promise<boolean> {
    try {
      const session = await this.ensureSession();

      const response = await this.client.post(
        `/execute_actions.fcgi?session=${session}`,
        {
          actions: [
            {
              action: "door",
              parameters: `door=${doorId}`,
            },
          ],
        }
      );

      return response.status === 200;
    } catch (error) {
      console.error("[ControlID] Failed to unlock door:", error);
      throw error;
    }
  }

  /**
   * Get door state (open/closed)
   */
  async getDoorState(): Promise<{ id: number; open: boolean }[]> {
    try {
      const session = await this.ensureSession();

      const response = await this.client.post(
        `/doors_state.fcgi?session=${session}`,
        {}
      );

      return response.data?.doors || [];
    } catch (error) {
      console.error("[ControlID] Failed to get door state:", error);
      throw error;
    }
  }

  /**
   * Get device configuration
   */
  async getDeviceConfig(): Promise<Record<string, unknown>> {
    try {
      const session = await this.ensureSession();

      const response = await this.client.post(
        `/get_config.fcgi?session=${session}`,
        {}
      );

      return response.data || {};
    } catch (error) {
      console.error("[ControlID] Failed to get device config:", error);
      throw error;
    }
  }

  /**
   * Logout from the device
   */
  async logout(): Promise<void> {
    try {
      if (this.session) {
        await this.client.post(
          `/logout.fcgi?session=${this.session.sessionId}`,
          {}
        );
        this.session = null;
      }
    } catch (error) {
      console.error("[ControlID] Logout failed:", error);
    }
  }

  /**
   * Health check - test connection to device
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get("/", { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      console.error("[ControlID] Health check failed:", error);
      return false;
    }
  }
}

export default ControlIdClient;
