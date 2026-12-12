export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type ProfessionalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED' | 'DELETED';
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'DECLINED';

export interface StatusEvent { status: string; at: number; by: string; reason?: string; }
export interface Professional { id: string; fullName: string; phone: string; email?: string; profession: string; specialty: string; city: string; status: ProfessionalStatus; avgRating: number; totalRatings: number; statusHistory?: StatusEvent[]; createdAt: number; updatedAt?: number; }
export interface Patient { id: string; fullName: string; phone: string; age: number; gender: string; city: string; status: UserStatus; createdAt: number; updatedAt?: number; }
export interface Appointment { id: string; bookingId: string; patientId: string; patientName: string; professionalId: string; professionalName: string; date: string; slotTime: string; status: AppointmentStatus; statusHistory?: StatusEvent[]; proUnavailable?: boolean; createdAt: number; updatedAt?: number; }
export interface Notification { id: string; toUid: string; title: string; body: string; type: string; read: boolean; createdAt: number; }
export interface AuditLog { id: string; actorUid: string; actorEmail?: string; action: string; entity: string; createdAt: number; }
