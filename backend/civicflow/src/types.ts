export type Priority = 'urgent' | 'high' | 'medium' | 'low';
export type Zone = 'Downtown' | 'Northside' | 'Eastside' | 'Westside';
export type Status = 'open' | 'resolved';

export interface Volunteer {
  id: string;
  name: string;
  email: string;
  skills: string[];
  location: Zone;
  availability: boolean;
  rating: number;
  createdAt: string;
}

export interface Mission {
  id: string;
  title: string;
  priority: Priority;
  requiredSkills: string[];
  location: Zone;
  status: Status;
  urgencyScore: number;
  createdAt: string;
}

export interface Assignment {
  id: string;
  missionId: string;
  volunteerId: string;
  assignedAt: string;
}

export interface HistoricalDemand {
  week: number;
  count: number;
}
