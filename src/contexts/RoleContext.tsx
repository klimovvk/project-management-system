import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserRole, User, Permission } from '../types/roles';
import rolesData from '../data/roles.json';

interface RoleContextType {
  currentUser: User | null;
  currentRole: UserRole | null;
  allRoles: UserRole[];
  allUsers: User[];
  switchUser: (userId: string) => void;
  hasPermission: (permission: Permission) => boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allRoles] = useState<UserRole[]>(rolesData.roles);
  const [allUsers] = useState<User[]>(rolesData.users);

  const currentRole = currentUser 
    ? allRoles.find(role => role.id === currentUser.roleId) || null
    : null;

  useEffect(() => {
    const savedUserId = localStorage.getItem('currentUserId');
    if (savedUserId) {
      const user = allUsers.find(u => u.id === savedUserId);
      if (user) {
        setCurrentUser(user);
      } else {
        setCurrentUser(allUsers[0]);
      }
    } else {
      setCurrentUser(allUsers[0]);
    }
  }, [allUsers]);

  const switchUser = (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('currentUserId', userId);
    }
  };

  const hasPermission = (permission: Permission): boolean => {
    return currentRole?.permissions.includes(permission) || false;
  };

  const value: RoleContextType = {
    currentUser,
    currentRole,
    allRoles,
    allUsers,
    switchUser,
    hasPermission
  };

  return (
    <RoleContext.Provider value={value}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}