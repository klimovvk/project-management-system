import { User, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useRole } from '../contexts/RoleContext';

export function RoleToggle() {
  const { currentRole, allRoles, allUsers, switchUser } = useRole();
  const [isOpen, setIsOpen] = useState(false);

  if (!currentRole) return null;

  const handleRoleSelect = (roleId: string) => {
    const user = allUsers.find(u => u.roleId === roleId);
    if (user) {
      switchUser(user.id);
      setIsOpen(false);
    }
  };

  return (
    <div className="p-4">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-3 py-2 text-sm bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
        >
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-500" />
            <span className="text-gray-700">{currentRole.name}</span>
          </div>
          <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsOpen(false)}
            />
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-lg shadow-lg border z-20">
              {allRoles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => handleRoleSelect(role.id)}
                  className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors ${
                    currentRole.id === role.id ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                  }`}
                >
                  {role.name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}