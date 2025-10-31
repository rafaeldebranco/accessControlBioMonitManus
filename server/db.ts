import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, facialDevices, videoDevices, doorControls, userBiometrics, accessLogs, videoEvents } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(users.createdAt);
}

// Facial Devices Queries
export async function getAllFacialDevices() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(facialDevices).orderBy(facialDevices.createdAt);
}

export async function getFacialDeviceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(facialDevices).where(eq(facialDevices.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Video Devices Queries
export async function getAllVideoDevices() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(videoDevices).orderBy(videoDevices.createdAt);
}

export async function getVideoDeviceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(videoDevices).where(eq(videoDevices.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Door Controls Queries
export async function getAllDoorControls() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(doorControls).orderBy(doorControls.createdAt);
}

export async function getDoorControlById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(doorControls).where(eq(doorControls.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// User Biometrics Queries
export async function getUserBiometricsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(userBiometrics).where(eq(userBiometrics.userId, userId));
}

// Access Logs Queries
export async function getAccessLogs(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(accessLogs).orderBy(accessLogs.timestamp).limit(limit).offset(offset);
}

export async function getAccessLogsByUserId(userId: number, limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(accessLogs).where(eq(accessLogs.userId, userId)).orderBy(accessLogs.timestamp).limit(limit);
}

// Video Events Queries
export async function getVideoEvents(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(videoEvents).orderBy(videoEvents.timestamp).limit(limit).offset(offset);
}


