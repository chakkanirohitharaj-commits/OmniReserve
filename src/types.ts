export type UserRole = 'admin' | 'doctor' | 'staff' | 'user';

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  displacementCount: number;
}

export type ResourceType = 'lab' | 'room' | 'equipment' | 'bed';

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  capacity: number;
  status: 'available' | 'maintenance' | 'occupied';
  description: string;
}

export type BookingStatus = 'active' | 'cancelled' | 'waitlisted' | 'overridden';

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  resourceId: string;
  resourceName: string;
  startTime: number; // timestamp
  endTime: number; // timestamp
  priorityScore: number;
  urgencyLevel: number; // 1: Normal, 2: High, 3: Emergency
  status: BookingStatus;
  createdAt: number;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'info' | 'warning' | 'alert';
  read: boolean;
  timestamp: number;
}
