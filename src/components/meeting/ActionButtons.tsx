import React from 'react';
import { Save, Send, Play, Square, Archive, X, Edit, Users, Calendar } from 'lucide-react';
import { MeetingStatus } from '../MeetingCard';

interface ActionButtonsProps {
  status: MeetingStatus;
  role: 'administrator' | 'participant';
  onStatusChange: (newStatus: MeetingStatus) => void;
  onEdit: () => void;
  onCancel: () => void;
  meetingLink?: string;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  status,
  role,
  onStatusChange,
  onEdit,
  onCancel,
  meetingLink
}) => {
  const getButtons = () => {
    const buttons: JSX.Element[] = [];
    const isAdmin = role === 'administrator';

    switch (status) {
      case 'Черновик':
        if (isAdmin) {
          buttons.push(
            <button
              key="save"
              onClick={() => {/* Save draft */}}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <Save className="w-4 h-4" />
              <span>Сохранить черновик</span>
            </button>,
            <button
              key="schedule"
              onClick={() => onStatusChange('Запланировано')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Calendar className="w-4 h-4" />
              <span>Запланировать</span>
            </button>
          );
        }
        break;

      case 'Запланировано':
        if (isAdmin) {
          buttons.push(
            <button
              key="edit"
              onClick={onEdit}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <Edit className="w-4 h-4" />
              <span>Редактировать</span>
            </button>,
            <button
              key="prepare"
              onClick={() => onStatusChange('Подготовка')}
              className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
            >
              <Users className="w-4 h-4" />
              <span>Перейти к подготовке</span>
            </button>,
            <button
              key="cancel"
              onClick={() => onStatusChange('Отменено')}
              className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <X className="w-4 h-4" />
              <span>Отменить</span>
            </button>
          );
        } else {
          buttons.push(
            <button
              key="calendar"
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Calendar className="w-4 h-4" />
              <span>Добавить в календарь</span>
            </button>
          );
        }
        break;

      case 'Подготовка':
        if (isAdmin) {
          buttons.push(
            <button
              key="ready"
              onClick={() => onStatusChange('Ожидается')}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Send className="w-4 h-4" />
              <span>Готово к проведению</span>
            </button>,
            <button
              key="cancel"
              onClick={() => onStatusChange('Отменено')}
              className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <X className="w-4 h-4" />
              <span>Отменить</span>
            </button>
          );
        }
        break;

      case 'Ожидается':
        if (isAdmin) {
          buttons.push(
            <button
              key="start"
              onClick={() => onStatusChange('В процессе')}
              className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
            >
              <Play className="w-4 h-4" />
              <span>Начать совещание</span>
            </button>,
            <button
              key="cancel"
              onClick={() => onStatusChange('Отменено')}
              className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <X className="w-4 h-4" />
              <span>Отменить</span>
            </button>
          );
        } else {
          if (meetingLink) {
            buttons.push(
              <a
                key="join"
                href={meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Play className="w-4 h-4" />
                <span>Подключиться</span>
              </a>
            );
          }
        }
        break;

      case 'В процессе':
        if (isAdmin) {
          buttons.push(
            <button
              key="end"
              onClick={() => onStatusChange('Завершено')}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <Square className="w-4 h-4" />
              <span>Завершить совещание</span>
            </button>
          );
        } else {
          if (meetingLink) {
            buttons.push(
              <a
                key="join"
                href={meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Play className="w-4 h-4" />
                <span>Подключиться к встрече</span>
              </a>
            );
          }
        }
        break;

      case 'Завершено':
        if (isAdmin) {
          buttons.push(
            <button
              key="archive"
              onClick={() => onStatusChange('Архив')}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <Archive className="w-4 h-4" />
              <span>Отправить в архив</span>
            </button>
          );
        }
        break;

      case 'Архив':
        // Только просмотр, никаких действий
        break;

      case 'Отменено':
        if (isAdmin) {
          buttons.push(
            <button
              key="reschedule"
              onClick={() => onStatusChange('Запланировано')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Calendar className="w-4 h-4" />
              <span>Перепланировать</span>
            </button>
          );
        }
        break;
    }

    return buttons;
  };

  const buttons = getButtons();

  if (buttons.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
      <div className="flex space-x-2">
        {buttons}
      </div>
      <div className="text-sm text-gray-500">
        {role === 'administrator' ? 'Администратор' : 'Участник'}
      </div>
    </div>
  );
};