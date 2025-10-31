import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  photoUrl: text("photoUrl"),
  role: mysqlEnum("role", ["user", "admin", "operator"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Facial Recognition Devices Table
export const facialDevices = mysqlTable("facial_devices", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  brand: mysqlEnum("brand", ["controlid", "hikvision", "intelbras"]).notNull(),
  model: varchar("model", { length: 255 }),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull().unique(),
  port: int("port").default(80),
  username: varchar("username", { length: 255 }),
  password: varchar("password", { length: 255 }),
  serialNumber: varchar("serialNumber", { length: 255 }),
  location: varchar("location", { length: 255 }),
  isActive: boolean("isActive").default(true),
  lastHealthCheck: timestamp("lastHealthCheck"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FacialDevice = typeof facialDevices.$inferSelect;
export type InsertFacialDevice = typeof facialDevices.$inferInsert;

// Video Monitoring Devices Table (DVR, NVR, IP Cameras)
export const videoDevices = mysqlTable("video_devices", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["dvr", "nvr", "ipcamera"]).notNull(),
  brand: mysqlEnum("brand", ["controlid", "hikvision", "intelbras"]).notNull(),
  model: varchar("model", { length: 255 }),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull().unique(),
  port: int("port").default(80),
  username: varchar("username", { length: 255 }),
  password: varchar("password", { length: 255 }),
  serialNumber: varchar("serialNumber", { length: 255 }),
  location: varchar("location", { length: 255 }),
  streamUrl: text("streamUrl"),
  channels: int("channels").default(1),
  isActive: boolean("isActive").default(true),
  lastHealthCheck: timestamp("lastHealthCheck"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VideoDevice = typeof videoDevices.$inferSelect;
export type InsertVideoDevice = typeof videoDevices.$inferInsert;

// Door Control/Relay Table
export const doorControls = mysqlTable("door_controls", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  facialDeviceId: int("facial_device_id").notNull(),
  relayId: int("relay_id"),
  location: varchar("location", { length: 255 }),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DoorControl = typeof doorControls.$inferSelect;
export type InsertDoorControl = typeof doorControls.$inferInsert;

// User Biometric Registration Table
export const userBiometrics = mysqlTable("user_biometrics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  facialDeviceId: int("facial_device_id").notNull(),
  photoUrl: text("photoUrl"),
  enrollmentStatus: mysqlEnum("enrollment_status", ["pending", "enrolled", "failed"]).default("pending"),
  enrollmentDate: timestamp("enrollment_date"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserBiometric = typeof userBiometrics.$inferSelect;
export type InsertUserBiometric = typeof userBiometrics.$inferInsert;

// Access Logs Table
export const accessLogs = mysqlTable("access_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id"),
  facialDeviceId: int("facial_device_id").notNull(),
  doorControlId: int("door_control_id"),
  accessType: mysqlEnum("access_type", ["granted", "denied", "manual_override"]).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  photoUrl: text("photoUrl"),
  confidence: decimal("confidence", { precision: 5, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AccessLog = typeof accessLogs.$inferSelect;
export type InsertAccessLog = typeof accessLogs.$inferInsert;

// Video Monitoring Events Table
export const videoEvents = mysqlTable("video_events", {
  id: int("id").autoincrement().primaryKey(),
  videoDeviceId: int("video_device_id").notNull(),
  eventType: mysqlEnum("event_type", ["motion_detection", "recording", "alarm", "manual_unlock"]).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  recordingUrl: text("recording_url"),
  thumbnailUrl: text("thumbnail_url"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VideoEvent = typeof videoEvents.$inferSelect;
export type InsertVideoEvent = typeof videoEvents.$inferInsert;

// Device Configuration Table
export const deviceConfigurations = mysqlTable("device_configurations", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: int("device_id").notNull(),
  deviceType: mysqlEnum("device_type", ["facial", "video"]).notNull(),
  configKey: varchar("config_key", { length: 255 }).notNull(),
  configValue: text("config_value"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DeviceConfiguration = typeof deviceConfigurations.$inferSelect;
export type InsertDeviceConfiguration = typeof deviceConfigurations.$inferInsert;