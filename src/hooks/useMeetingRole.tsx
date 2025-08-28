import { useRole } from '../contexts/RoleContext';
import { MeetingData } from '../components/MeetingCard';

export type SimpleMeetingRole = 'administrator' | 'participant';

export function useMeetingRole(meeting: MeetingData | null): SimpleMeetingRole {
  const { currentUser } = useRole();
  
  if (!meeting || !currentUser) {
    return 'participant';
  }
  
  // Простая логика: если пользователь - администратор совещания, то роль 'administrator'
  if (meeting.administrator === currentUser.name) {
    return 'administrator';
  }
  
  return 'participant';
}

export function canViewMeeting(meeting: MeetingData, currentUser: string | null): boolean {
  if (!currentUser) return false;
  
  // Черновик видит только администратор
  if (meeting.status === 'Черновик') {
    return meeting.administrator === currentUser;
  }
  
  // Все остальные статусы видят участники и администратор
  return meeting.administrator === currentUser || 
         meeting.participants.includes(currentUser);
}