import React, { useState } from 'react';
import { Plus, Edit, Trash2, Calendar, User, CheckSquare } from 'lucide-react';
import { ProtocolData } from '../MeetingCard';

interface ProtocolSectionProps {
  protocol: ProtocolData;
  role: 'administrator' | 'participant';
  onProtocolUpdate: (protocol: ProtocolData) => void;
}

export const ProtocolSection: React.FC<ProtocolSectionProps> = ({
  protocol,
  role,
  onProtocolUpdate
}) => {
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [editContent, setEditContent] = useState(protocol.content);
  const [editSummary, setEditSummary] = useState(protocol.summary);
  const [newDecision, setNewDecision] = useState({ text: '', responsible: '', deadline: '' });
  const [newTask, setNewTask] = useState({ title: '', assignee: '', deadline: '', priority: 'Средний' });
  const [showAddDecision, setShowAddDecision] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);

  const canEdit = role === 'administrator';

  const handleSaveContent = () => {
    onProtocolUpdate({ ...protocol, content: editContent, summary: editSummary });
    setIsEditingContent(false);
  };

  const handleAddDecision = () => {
    if (!newDecision.text) return;
    
    const decision = {
      id: Date.now().toString(),
      ...newDecision
    };
    
    onProtocolUpdate({ 
      ...protocol, 
      decisions: [...protocol.decisions, decision] 
    });
    
    setNewDecision({ text: '', responsible: '', deadline: '' });
    setShowAddDecision(false);
  };

  const handleRemoveDecision = (decisionId: string) => {
    onProtocolUpdate({ 
      ...protocol, 
      decisions: protocol.decisions.filter(d => d.id !== decisionId) 
    });
  };

  const handleAddTask = () => {
    if (!newTask.title || !newTask.assignee) return;
    
    const task = {
      id: Date.now().toString(),
      ...newTask
    };
    
    onProtocolUpdate({ 
      ...protocol, 
      tasks: [...protocol.tasks, task] 
    });
    
    setNewTask({ title: '', assignee: '', deadline: '', priority: 'Средний' });
    setShowAddTask(false);
  };

  const handleRemoveTask = (taskId: string) => {
    onProtocolUpdate({ 
      ...protocol, 
      tasks: protocol.tasks.filter(t => t.id !== taskId) 
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Высокий': return 'text-red-600 bg-red-100';
      case 'Средний': return 'text-yellow-600 bg-yellow-100';
      case 'Низкий': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Протокол</h3>
        {canEdit && !isEditingContent && (
          <button
            onClick={() => setIsEditingContent(true)}
            className="flex items-center space-x-2 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            <Edit className="w-4 h-4" />
            <span>Редактировать</span>
          </button>
        )}
      </div>

      {/* Protocol Content */}
      <div className="space-y-4">
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Краткое изложение</h4>
          {isEditingContent ? (
            <textarea
              value={editSummary}
              onChange={(e) => setEditSummary(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg resize-none"
              rows={3}
              placeholder="Кратко опишите основные моменты совещания..."
            />
          ) : (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-gray-700">{protocol.summary || 'Краткое изложение не добавлено'}</p>
            </div>
          )}
        </div>

        <div>
          <h4 className="font-medium text-gray-900 mb-2">Подробный протокол</h4>
          {isEditingContent ? (
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg resize-none"
              rows={8}
              placeholder="Детальное описание хода совещания, обсуждений, вопросов..."
            />
          ) : (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-gray-700 whitespace-pre-wrap">{protocol.content || 'Протокол не добавлен'}</p>
            </div>
          )}
        </div>

        {isEditingContent && (
          <div className="flex space-x-2">
            <button
              onClick={handleSaveContent}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Сохранить
            </button>
            <button
              onClick={() => {
                setIsEditingContent(false);
                setEditContent(protocol.content);
                setEditSummary(protocol.summary);
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Отмена
            </button>
          </div>
        )}
      </div>

      {/* Decisions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-900">Принятые решения</h4>
          <span className="text-sm text-gray-500">{protocol.decisions.length} решений</span>
        </div>

        {protocol.decisions.map(decision => (
          <div key={decision.id} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg">
            <CheckSquare className="w-5 h-5 text-green-600 mt-0.5" />
            <div className="flex-grow">
              <p className="text-gray-900">{decision.text}</p>
              <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                {decision.responsible && (
                  <div className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>Ответственный: {decision.responsible}</span>
                  </div>
                )}
                {decision.deadline && (
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>До: {decision.deadline}</span>
                  </div>
                )}
              </div>
            </div>
            {canEdit && (
              <button
                onClick={() => handleRemoveDecision(decision.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}

        {canEdit && (
          <div className="space-y-3">
            {!showAddDecision ? (
              <button
                onClick={() => setShowAddDecision(true)}
                className="flex items-center space-x-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 text-gray-600 hover:text-gray-700 w-full"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить решение</span>
              </button>
            ) : (
              <div className="p-4 border border-gray-300 rounded-lg space-y-3">
                <textarea
                  placeholder="Описание принятого решения"
                  value={newDecision.text}
                  onChange={(e) => setNewDecision({ ...newDecision, text: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded resize-none"
                  rows={2}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Ответственный"
                    value={newDecision.responsible}
                    onChange={(e) => setNewDecision({ ...newDecision, responsible: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                  <input
                    type="date"
                    value={newDecision.deadline}
                    onChange={(e) => setNewDecision({ ...newDecision, deadline: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleAddDecision}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    disabled={!newDecision.text}
                  >
                    Добавить
                  </button>
                  <button
                    onClick={() => {
                      setShowAddDecision(false);
                      setNewDecision({ text: '', responsible: '', deadline: '' });
                    }}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tasks */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-900">Задачи</h4>
          <span className="text-sm text-gray-500">{protocol.tasks.length} задач</span>
        </div>

        {protocol.tasks.map(task => (
          <div key={task.id} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded flex items-center justify-center text-xs font-medium mt-0.5">
              T
            </div>
            <div className="flex-grow">
              <div className="flex items-center space-x-2">
                <h5 className="font-medium text-gray-900">{task.title}</h5>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                <div className="flex items-center space-x-1">
                  <User className="w-4 h-4" />
                  <span>{task.assignee}</span>
                </div>
                {task.deadline && (
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>До: {task.deadline}</span>
                  </div>
                )}
              </div>
            </div>
            {canEdit && (
              <button
                onClick={() => handleRemoveTask(task.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}

        {canEdit && (
          <div className="space-y-3">
            {!showAddTask ? (
              <button
                onClick={() => setShowAddTask(true)}
                className="flex items-center space-x-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 text-gray-600 hover:text-gray-700 w-full"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить задачу</span>
              </button>
            ) : (
              <div className="p-4 border border-gray-300 rounded-lg space-y-3">
                <input
                  type="text"
                  placeholder="Название задачи"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded"
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Исполнитель"
                    value={newTask.assignee}
                    onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                  <input
                    type="date"
                    value={newTask.deadline}
                    onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option>Низкий</option>
                    <option>Средний</option>
                    <option>Высокий</option>
                  </select>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleAddTask}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    disabled={!newTask.title || !newTask.assignee}
                  >
                    Добавить
                  </button>
                  <button
                    onClick={() => {
                      setShowAddTask(false);
                      setNewTask({ title: '', assignee: '', deadline: '', priority: 'Средний' });
                    }}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Attendees */}
      {protocol.attendees.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900">Присутствовали</h4>
          <div className="flex flex-wrap gap-2">
            {protocol.attendees.map((attendee, index) => (
              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                {attendee}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};