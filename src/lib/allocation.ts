import { UserRole } from '../types';

export const WEIGHTS = {
  urgency: 0.4,
  role: 0.3,
  time: 0.2,
  demand: 0.1,
};

export const ROLE_PRIORITY: Record<UserRole, number> = {
  admin: 3,
  doctor: 3,
  staff: 2,
  user: 1,
};

/**
 * Calculates a priority score for a booking request.
 * Higher is more important.
 */
export function calculatePriorityScore(params: {
  urgencyLevel: number; // 1-3
  role: UserRole;
  startTime: number;
  displacementCount: number;
}) {
  const { urgencyLevel, role, startTime, displacementCount } = params;
  
  // 1. Urgency Level (1: Normal, 2: High, 3: Emergency)
  const urgencyPart = (urgencyLevel / 3) * 100 * WEIGHTS.urgency;
  
  // 2. User Role Priority
  const rolePart = (ROLE_PRIORITY[role] / 3) * 100 * WEIGHTS.role;
  
  // 3. Time Sensitivity (Closer to now = Higher Score)
  const now = Date.now();
  const timeDiffHours = (startTime - now) / (1000 * 60 * 60);
  const timeFactor = Math.max(0, 1 - (timeDiffHours / 168)); // Decay over a week
  const timePart = timeFactor * 100 * WEIGHTS.time;
  
  // 4. Fairness/Demand adjustment
  // If user has been displaced many times, boost their priority
  const fairnessBoost = Math.min(20, displacementCount * 5);
  
  return urgencyPart + rolePart + timePart + fairnessBoost;
}

export interface AllocationResult {
  canBook: boolean;
  needsOverride: boolean;
  conflictBookingId?: string;
  suggestion?: string;
}

/**
 * Basic conflict detection logic
 */
export function detectConflict(
  request: { startTime: number; endTime: number },
  existingBookings: { startTime: number; endTime: number; id: string }[]
) {
  return existingBookings.find(b => 
    (request.startTime < b.endTime && request.endTime > b.startTime)
  );
}
