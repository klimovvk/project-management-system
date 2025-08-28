import React from 'react';
import { MeetingStatus } from '../MeetingCard';

interface StatusIndicatorProps {
  status: MeetingStatus;
  className?: string;
}

const statusConfig: Record<MeetingStatus, { bg: string; text: string; border: string }> = {
  'Черновик': { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
  'Запланировано': { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
  'Подготовка': { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' },
  'Ожидается': { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
  'В процессе': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
  'Завершено': { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' },
  'Архив': { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-300' },
  'Отменено': { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' }
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, className = '' }) => {
  const config = statusConfig[status];
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border} ${className}`}>
      {status}
    </span>
  );
};