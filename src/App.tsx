import React, { useState } from 'react';
import { Calendar, User, Users, FolderOpen, ChevronRight, Menu, X, Plus } from 'lucide-react';
import TaskCard, { TaskData } from './components/TaskCard';
import MeetingCard, { MeetingData } from './components/MeetingCard';
import DayView from './components/DayView';
import WeekView from './components/WeekView';
import MonthView from './components/MonthView';
import { RoleProvider } from './contexts/RoleContext';
import { RoleToggle } from './components/RoleToggle';
import { StatusIndicator } from './components/meeting/StatusIndicator';
import { demoMeetings } from './data/demo-meetings';

const App = () => {
  const [currentPage, setCurrentPage] = useState('my-work');
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedSubproject, setSelectedSubproject] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [selectedParent, setSelectedParent] = useState('');
  const [selectedTask, setSelectedTask] = useState<TaskData | null>(null);
  const [showTaskCard, setShowTaskCard] = useState(false);
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [tasksData, setTasksData] = useState<Record<string, TaskData>>({});
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingData | null>(null);
  const [showMeetingCard, setShowMeetingCard] = useState(false);
  const [meetingsDetailedData, setMeetingsDetailedData] = useState<Record<string, MeetingData>>({});
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [projectsData, setProjectsData] = useState({
    'project-1': {
      name: 'Проект 1',
      subprojects: {
        'subproject-1': {
          name: 'Подпроект 1',
          tasks: ['Задача 1 Подпроекта 1', 'Задача 2 Подпроекта 1']
        },
        'subproject-2': {
          name: 'Подпроект 2',
          tasks: ['Задача 1 Подпроекта 2', 'Задача 2 Подпроекта 2']
        }
      },
      tasks: ['Задача Проекта 1']
    }
  });
  const [meetingsData, setMeetingsData] = useState([
    { id: '1', name: 'Совещание 1', projectId: 'project-1', subprojectId: null },
    { id: '2', name: 'Совещание 2', projectId: null, subprojectId: null }
  ]);


  const projects = projectsData;
  const meetings = meetingsData.map(m => m.name);

  const userStats = {
    totalTasks: 5,
    completedTasks: 2,
    upcomingMeetings: 2,
    activeProjects: 1
  };

  const menuItems = [
    { id: 'my-work', name: 'Моя работа', icon: User, defaultTab: 'dashboard' },
    { id: 'calendar', name: 'Календарь', icon: Calendar, defaultTab: 'day' },
    { id: 'meetings', name: 'Совещания', icon: Users, defaultTab: 'all-meetings' },
    { id: 'projects', name: 'Проекты', icon: FolderOpen, defaultTab: 'all-projects' }
  ];

  const handleMenuItemClick = (item) => {
    setCurrentPage(item.id);
    setCurrentTab(item.defaultTab);
    setSelectedProject(null);
    setSelectedSubproject(null);
    setSidebarOpen(false);
  };

  const handleCreateClick = (type) => {
    if (type === 'meeting') {
      // Для совещания открываем MeetingCard в режиме создания
      const newMeeting = createMeetingData('Новое совещание');
      setMeetingsDetailedData(prev => ({ ...prev, [newMeeting.id]: newMeeting }));
      setSelectedMeeting(newMeeting);
      setShowMeetingCard(true);
      setShowCreateMenu(false);
    } else {
      setModalType(type);
      setShowModal(true);
      setShowCreateMenu(false);
      setNewItemName('');
      setSelectedParent('');
    }
  };

  const handleCreateSubmit = () => {
    if (!newItemName.trim()) return;

    if (modalType === 'project') {
      const newId = 'project-' + (Object.keys(projectsData).length + 1);
      if (selectedParent) {
        const [projectId] = selectedParent.split('-');
        const newSubId = 'subproject-' + (Object.keys(projectsData[projectId].subprojects).length + 1);
        setProjectsData(prev => ({
          ...prev,
          [projectId]: {
            ...prev[projectId],
            subprojects: {
              ...prev[projectId].subprojects,
              [newSubId]: {
                name: newItemName,
                tasks: []
              }
            }
          }
        }));
      } else {
        setProjectsData(prev => ({
          ...prev,
          [newId]: {
            name: newItemName,
            subprojects: {},
            tasks: []
          }
        }));
      }
    } else if (modalType === 'task') {
      if (selectedParent) {
        const [projectId, subprojectId] = selectedParent.split('-');
        if (subprojectId) {
          setProjectsData(prev => ({
            ...prev,
            [projectId]: {
              ...prev[projectId],
              subprojects: {
                ...prev[projectId].subprojects,
                [subprojectId]: {
                  ...prev[projectId].subprojects[subprojectId],
                  tasks: [...prev[projectId].subprojects[subprojectId].tasks, newItemName]
                }
              }
            }
          }));
        } else {
          setProjectsData(prev => ({
            ...prev,
            [projectId]: {
              ...prev[projectId],
              tasks: [...prev[projectId].tasks, newItemName]
            }
          }));
        }
      }
    }

    setShowModal(false);
    setNewItemName('');
    setSelectedParent('');
  };

  const getParentOptions = () => {
    const options = [];
    Object.entries(projectsData).forEach(([projectId, project]) => {
      if (modalType === 'project') {
        options.push({ value: projectId, label: project.name });
      } else {
        options.push({ value: projectId, label: project.name });
        Object.entries(project.subprojects).forEach(([subId, subproject]) => {
          options.push({ value: `${projectId}-${subId}`, label: `${project.name} → ${subproject.name}` });
        });
      }
    });
    return options;
  };

  const getRelatedMeetings = (projectId, subprojectId = null) => {
    return meetingsData.filter(meeting => 
      meeting.projectId === projectId && meeting.subprojectId === subprojectId
    );
  };

  const createTaskData = (taskName: string, projectName: string): TaskData => {
    const taskId = `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    return {
      id: taskId,
      name: taskName,
      description: '',
      startDate: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      deadline: '',
      duration: '',
      assignee: '',
      creator: '',
      participants: [],
      watchers: [],
      priority: 'Средний',
      project: projectName,
      status: 'Новая',
      reminderTime: '',
      color: '#3B82F6',
      repeatType: 'Не повторяется',
      plannedHours: '',
      actualHours: '',
      expectedResult: '',
      acceptanceCriteria: [],
      subtasks: [],
      relatedTasks: [],
      tags: [],
      notifyChanges: false,
      sendProgress: false,
      remindDeadline: false
    };
  };

  const handleTaskClick = (taskName: string, projectName: string) => {
    const existingTask = Object.values(tasksData).find(task => 
      task.name === taskName && task.project === projectName
    );
    
    if (existingTask) {
      setSelectedTask(existingTask);
    } else {
      const newTask = createTaskData(taskName, projectName);
      setTasksData(prev => ({ ...prev, [newTask.id]: newTask }));
      setSelectedTask(newTask);
    }
    
    setShowTaskCard(true);
    setIsEditingTask(false);
  };

  const handleTaskSave = (updatedTask: TaskData) => {
    setTasksData(prev => ({ ...prev, [updatedTask.id]: updatedTask }));
    setSelectedTask(updatedTask);
    setIsEditingTask(false);
  };

  const handleTaskClose = () => {
    setShowTaskCard(false);
    setSelectedTask(null);
  };

  const createMeetingData = (meetingName: string, projectName?: string): MeetingData => {
    const meetingId = `meeting-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    return {
      id: meetingId,
      name: meetingName,
      type: 'Рабочее',
      administrator: 'Кирилл Огородов',
      projectName: projectName,
      startDate: new Date().toISOString().split('T')[0],
      startTime: '14:00',
      endDate: new Date().toISOString().split('T')[0],
      endTime: '16:00',
      duration: '2 часа',
      timezone: '',
      calendar: {
        name: 'Основной календарь',
        color: '#3B82F6'
      },
      repeatType: 'Не повторяется',
      location: '',
      participants: ['Кирилл Огородов'],
      description: '',
      reminders: ['За 15 минут'],
      attachments: [],
      eventColor: '#3B82F6',
      busyStatus: 'Занят',
      notifyParticipants: true,
      projectId: undefined,
      subprojectId: undefined
    };
  };

  const handleMeetingClick = (meetingName: string) => {
    const existingMeeting = Object.values(meetingsDetailedData).find(meeting => 
      meeting.name === meetingName
    );
    
    if (existingMeeting) {
      setSelectedMeeting(existingMeeting);
    } else {
      // Найдем связь с проектом из meetingsData
      const meetingData = meetingsData.find(m => m.name === meetingName);
      let projectName = undefined;
      if (meetingData && meetingData.projectId) {
        const project = projectsData[meetingData.projectId];
        if (project) {
          if (meetingData.subprojectId && project.subprojects[meetingData.subprojectId]) {
            projectName = `${project.name} → ${project.subprojects[meetingData.subprojectId].name}`;
          } else {
            projectName = project.name;
          }
        }
      }
      
      const newMeeting = createMeetingData(meetingName, projectName);
      // Сохраняем связи с проектами
      if (meetingData) {
        newMeeting.projectId = meetingData.projectId;
        newMeeting.subprojectId = meetingData.subprojectId;
      }
      
      setMeetingsDetailedData(prev => ({ ...prev, [newMeeting.id]: newMeeting }));
      setSelectedMeeting(newMeeting);
    }
    
    setShowMeetingCard(true);
  };

  const handleMeetingSave = (updatedMeeting: MeetingData) => {
    console.log('Сохранение совещания:', updatedMeeting);
    
    // Преобразуем projectName в projectId и subprojectId
    let projectId = null;
    let subprojectId = null;
    
    if (updatedMeeting.projectName) {
      // Ищем проект по имени
      const projectEntry = Object.entries(projectsData).find(([id, project]) => {
        if (updatedMeeting.projectName.includes(' → ')) {
          // Подпроект: "Проект → Подпроект"
          const [projectName, subprojectName] = updatedMeeting.projectName.split(' → ');
          return project.name === projectName;
        } else {
          // Обычный проект
          return project.name === updatedMeeting.projectName;
        }
      });
      
      if (projectEntry) {
        projectId = projectEntry[0];
        
        if (updatedMeeting.projectName.includes(' → ')) {
          // Находим subproject
          const [, subprojectName] = updatedMeeting.projectName.split(' → ');
          const subprojectEntry = Object.entries(projectEntry[1].subprojects || {}).find(
            ([id, subproject]) => subproject.name === subprojectName
          );
          if (subprojectEntry) {
            subprojectId = subprojectEntry[0];
          }
        }
      }
    }
    
    // Обновляем объект с корректными ID
    const meetingWithIds = {
      ...updatedMeeting,
      projectId,
      subprojectId
    };
    
    console.log('Обновленное совещание с ID:', meetingWithIds);
    
    // Обновляем meetingsDetailedData
    setMeetingsDetailedData(prev => ({ ...prev, [meetingWithIds.id]: meetingWithIds }));
    
    // Проверяем, есть ли совещание в meetingsData
    const existingMeetingIndex = meetingsData.findIndex(m => m.name === meetingWithIds.name);
    
    if (existingMeetingIndex === -1) {
      // Новое совещание - добавляем в meetingsData
      const newId = Date.now().toString();
      setMeetingsData(prev => [...prev, {
        id: newId,
        name: meetingWithIds.name,
        projectId: projectId,
        subprojectId: subprojectId
      }]);
    } else {
      // Обновляем существующее совещание
      setMeetingsData(prev => prev.map((meeting, index) => 
        index === existingMeetingIndex 
          ? {
              ...meeting,
              name: meetingWithIds.name,
              projectId: projectId,
              subprojectId: subprojectId
            }
          : meeting
      ));
    }
    
    setSelectedMeeting(meetingWithIds);
    
    // Закрываем форму после сохранения
    setShowMeetingCard(false);
  };

  const handleMeetingClose = () => {
    setShowMeetingCard(false);
    setSelectedMeeting(null);
  };


  const Sidebar = () => (
    <>
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <div className={`fixed left-0 top-0 h-full w-64 bg-blue-600 text-white z-50 transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold">Управление проектами</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white hover:text-gray-300"
            >
              <X size={24} />
            </button>
          </div>
          
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuItemClick(item)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    currentPage === item.id 
                      ? 'bg-blue-700 text-white' 
                      : 'text-blue-100 hover:bg-blue-700 hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
        
        <RoleToggle />
      </div>
    </>
  );

  const TopBar = () => (
    <div className="lg:ml-64 bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center">
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden mr-4 text-gray-600 hover:text-gray-900"
        >
          <Menu size={24} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {menuItems.find(item => item.id === currentPage)?.name}
        </h1>
      </div>
    </div>
  );

  const TabBar = ({ tabs, currentTab, onTabChange }) => (
    <div className="border-b border-gray-200 mb-4">
      <div className="flex space-x-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              currentTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>
    </div>
  );

  const MyWorkPage = () => {
    const tabs = [
      { id: 'dashboard', name: 'Дашборд' },
      { id: 'tasks-meetings', name: 'Задачи и совещания' }
    ];

    return (
      <div>
        <TabBar tabs={tabs} currentTab={currentTab} onTabChange={setCurrentTab} />
        
        {currentTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg shadow border">
              <h3 className="text-lg font-semibold text-gray-700">Всего задач</h3>
              <p className="text-3xl font-bold text-blue-600">{userStats.totalTasks}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border">
              <h3 className="text-lg font-semibold text-gray-700">Выполнено</h3>
              <p className="text-3xl font-bold text-green-600">{userStats.completedTasks}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border">
              <h3 className="text-lg font-semibold text-gray-700">Предстоящие совещания</h3>
              <p className="text-3xl font-bold text-orange-600">{userStats.upcomingMeetings}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border">
              <h3 className="text-lg font-semibold text-gray-700">Активные проекты</h3>
              <p className="text-3xl font-bold text-purple-600">{userStats.activeProjects}</p>
            </div>
          </div>
        )}

        {currentTab === 'tasks-meetings' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">Задачи</h3>
              <div className="bg-white rounded-lg shadow border">
                {Object.values(projects).map(project =>
                  [...Object.values(project.subprojects).flatMap(sub => sub.tasks), ...project.tasks].map((task, index) => (
                    <div 
                      key={index} 
                      className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-blue-50 cursor-pointer transition-colors"
                      onClick={() => handleTaskClick(task, project.name)}
                    >
                      <p className="text-gray-800">{task}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-3">Совещания</h3>
              <div className="bg-white rounded-lg shadow border">
                {meetings.map((meeting, index) => (
                  <div 
                    key={index} 
                    className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-green-50 cursor-pointer transition-colors"
                    onClick={() => handleMeetingClick(meeting)}
                  >
                    <p className="text-gray-800">{meeting}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const CalendarPage = () => {
    const tabs = [
      { id: 'day', name: 'День' },
      { id: 'week', name: 'Неделя' },
      { id: 'month', name: 'Месяц' }
    ];

    const getAllTasks = (): TaskData[] => {
      return Object.values(tasksData);
    };

    const getAllMeetings = (): MeetingData[] => {
      return [...Object.values(meetingsDetailedData), ...demoMeetings];
    };

    const renderCalendarView = () => {
      const allTasks = getAllTasks();
      const allMeetings = getAllMeetings();

      switch (currentTab) {
        case 'day':
          return (
            <DayView
              selectedDate={calendarDate}
              onDateChange={setCalendarDate}
              tasks={allTasks}
              meetings={allMeetings}
              onTaskClick={(task) => {
                setSelectedTask(task);
                setShowTaskCard(true);
                setIsEditingTask(false);
              }}
              onMeetingClick={(meeting) => {
                setSelectedMeeting(meeting);
                setShowMeetingCard(true);
              }}
            />
          );
        case 'week':
          return (
            <WeekView
              selectedDate={calendarDate}
              onDateChange={setCalendarDate}
              tasks={allTasks}
              meetings={allMeetings}
              onTaskClick={(task) => {
                setSelectedTask(task);
                setShowTaskCard(true);
                setIsEditingTask(false);
              }}
              onMeetingClick={(meeting) => {
                setSelectedMeeting(meeting);
                setShowMeetingCard(true);
              }}
            />
          );
        case 'month':
          return (
            <MonthView
              selectedDate={calendarDate}
              onDateChange={setCalendarDate}
              tasks={allTasks}
              meetings={allMeetings}
              onTaskClick={(task) => {
                setSelectedTask(task);
                setShowTaskCard(true);
                setIsEditingTask(false);
              }}
              onMeetingClick={(meeting) => {
                setSelectedMeeting(meeting);
                setShowMeetingCard(true);
              }}
            />
          );
        default:
          return null;
      }
    };

    return (
      <div>
        <TabBar tabs={tabs} currentTab={currentTab} onTabChange={setCurrentTab} />
        {renderCalendarView()}
      </div>
    );
  };

  const MeetingsPage = () => {
    const tabs = [{ id: 'all-meetings', name: 'Все совещания' }];

    return (
      <div>
        <TabBar tabs={tabs} currentTab={currentTab} onTabChange={setCurrentTab} />
        
        <div className="bg-white rounded-lg shadow border">
          {/* Demo meetings with status indicators */}
          {demoMeetings.map((meeting) => (
            <div 
              key={meeting.id} 
              className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setSelectedMeeting(meeting);
                setShowMeetingCard(true);
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-800">{meeting.name}</h3>
                <StatusIndicator status={meeting.status} />
              </div>
              <p className="text-sm text-gray-500 mt-1">Администратор: {meeting.administrator}</p>
              <p className="text-sm text-gray-500">
                {meeting.startDate} {meeting.startTime} - {meeting.endTime} ({meeting.duration})
              </p>
              {meeting.projectName && (
                <p className="text-sm text-blue-600 mt-1">
                  Связано с: {meeting.projectName}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-2">
                Роль: {meeting.role === 'administrator' ? 'Администратор' : 'Участник'} | Пользователь: {meeting.currentUser}
              </p>
            </div>
          ))}
          
          {/* Original meetings */}
          {meetingsData.map((meeting, index) => (
            <div 
              key={index} 
              className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => handleMeetingClick(meeting.name)}
            >
              <h3 className="font-medium text-gray-800">{meeting.name}</h3>
              <p className="text-sm text-gray-500 mt-1">Статус: Запланировано</p>
              {meeting.projectId && (
                <p className="text-sm text-blue-600 mt-1">
                  Связано с: {projectsData[meeting.projectId]?.name}
                  {meeting.subprojectId && ` → ${projectsData[meeting.projectId]?.subprojects[meeting.subprojectId]?.name}`}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const ProjectsPage = () => {
    if (selectedSubproject) {
      const project = projects[selectedProject];
      const subproject = project.subprojects[selectedSubproject];
      const relatedMeetings = getRelatedMeetings(selectedProject, selectedSubproject);
      
      return (
        <div>
          <div className="flex items-center mb-4">
            <button
              onClick={() => setSelectedSubproject(null)}
              className="text-blue-600 hover:text-blue-800 mr-2"
            >
              ← Назад
            </button>
            <h2 className="text-xl font-semibold">{subproject.name}</h2>
          </div>
          
          <div className="mb-4">
            <div className="border-b border-gray-200">
              <div className="flex space-x-8">
                <button
                  onClick={() => setCurrentTab('tasks')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    currentTab === 'tasks'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Задачи
                </button>
                <button
                  onClick={() => setCurrentTab('meetings')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    currentTab === 'meetings'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Совещания
                </button>
              </div>
            </div>
          </div>

          {currentTab === 'tasks' && (
            <div className="bg-white rounded-lg shadow border">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold">Задачи подпроекта</h3>
              </div>
              {subproject.tasks.map((task, index) => (
                <div 
                  key={index} 
                  className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-blue-50 cursor-pointer transition-colors"
                  onClick={() => handleTaskClick(task, `${projects[selectedProject].name} → ${subproject.name}`)}
                >
                  <p className="text-gray-800">{task}</p>
                </div>
              ))}
            </div>
          )}

          {currentTab === 'meetings' && (
            <div className="bg-white rounded-lg shadow border">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold">Связанные совещания</h3>
              </div>
              {relatedMeetings.length > 0 ? (
                relatedMeetings.map((meeting, index) => (
                  <div 
                    key={index} 
                    className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleMeetingClick(meeting.name)}
                  >
                    <p className="text-gray-800">{meeting.name}</p>
                    <p className="text-sm text-gray-500 mt-1">Статус: Запланировано</p>
                  </div>
                ))
              ) : (
                <div className="p-4 text-gray-500">
                  Нет связанных совещаний
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    if (selectedProject) {
      const project = projects[selectedProject];
      const relatedMeetings = getRelatedMeetings(selectedProject);
      
      return (
        <div>
          <div className="flex items-center mb-4">
            <button
              onClick={() => setSelectedProject(null)}
              className="text-blue-600 hover:text-blue-800 mr-2"
            >
              ← Назад
            </button>
            <h2 className="text-xl font-semibold">{project.name}</h2>
          </div>
          
          <div className="mb-4">
            <div className="border-b border-gray-200">
              <div className="flex space-x-8">
                <button
                  onClick={() => setCurrentTab('overview')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    currentTab === 'overview'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Обзор
                </button>
                <button
                  onClick={() => setCurrentTab('meetings')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    currentTab === 'meetings'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Совещания
                </button>
              </div>
            </div>
          </div>

          {currentTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Подпроекты</h3>
                <div className="bg-white rounded-lg shadow border">
                  {Object.entries(project.subprojects).map(([subId, subproject]) => (
                    <div
                      key={subId}
                      onClick={() => {
                        setSelectedSubproject(subId);
                        setCurrentTab('tasks');
                      }}
                      className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <h4 className="font-medium text-gray-800">{subproject.name}</h4>
                        <p className="text-sm text-gray-500">{subproject.tasks.length} задач</p>
                      </div>
                      <ChevronRight size={20} className="text-gray-400" />
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Задачи проекта</h3>
                <div className="bg-white rounded-lg shadow border">
                  {project.tasks.map((task, index) => (
                    <div 
                      key={index} 
                      className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-blue-50 cursor-pointer transition-colors"
                      onClick={() => handleTaskClick(task, project.name)}
                    >
                      <p className="text-gray-800">{task}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentTab === 'meetings' && (
            <div className="bg-white rounded-lg shadow border">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold">Связанные совещания</h3>
              </div>
              {relatedMeetings.length > 0 ? (
                relatedMeetings.map((meeting, index) => (
                  <div 
                    key={index} 
                    className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleMeetingClick(meeting.name)}
                  >
                    <p className="text-gray-800">{meeting.name}</p>
                    <p className="text-sm text-gray-500 mt-1">Статус: Запланировано</p>
                    {meeting.subprojectId && (
                      <p className="text-sm text-blue-600 mt-1">
                        Подпроект: {project.subprojects[meeting.subprojectId]?.name}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-4 text-gray-500">
                  Нет связанных совещаний
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    const tabs = [{ id: 'all-projects', name: 'Все проекты' }];

    return (
      <div>
        <TabBar tabs={tabs} currentTab={currentTab} onTabChange={setCurrentTab} />
        
        <div className="bg-white rounded-lg shadow border">
          {Object.entries(projects).map(([projectId, project]) => (
            <div
              key={projectId}
              onClick={() => {
                setSelectedProject(projectId);
                setCurrentTab('overview');
              }}
              className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-800">{project.name}</h3>
                  <p className="text-sm text-gray-500">
                    {Object.keys(project.subprojects).length} подпроектов, {project.tasks.length} задач
                  </p>
                </div>
                <ChevronRight size={20} className="text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'my-work':
        return <MyWorkPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'meetings':
        return <MeetingsPage />;
      case 'projects':
        return <ProjectsPage />;
      default:
        return <MyWorkPage />;
    }
  };

  return (
    <RoleProvider>
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <TopBar />
        
        <div className="lg:ml-64 px-6 py-8">
          {renderCurrentPage()}
        </div>

      <div className="fixed bottom-6 right-6 z-30">
        <div className="relative">
          {showCreateMenu && (
            <div className="absolute bottom-16 right-0 bg-white rounded-lg shadow-lg border py-2 min-w-48">
              <button
                onClick={() => handleCreateClick('project')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2"
              >
                <FolderOpen size={16} />
                <span>Проект</span>
              </button>
              <button
                onClick={() => handleCreateClick('task')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2"
              >
                <User size={16} />
                <span>Задачу</span>
              </button>
              <button
                onClick={() => handleCreateClick('meeting')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2"
              >
                <Users size={16} />
                <span>Совещание</span>
              </button>
            </div>
          )}
          
          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-colors"
          >
            <Plus size={24} className={`transform transition-transform ${showCreateMenu ? 'rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {showModal && modalType !== 'meeting' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex">
          <div className="ml-auto w-1/2 h-full bg-white shadow-lg">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  {modalType === 'project' && 'Создать проект'}
                  {modalType === 'task' && 'Создать задачу'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Название
                </label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Введите название ${modalType === 'project' ? 'проекта' : 'задачи'}`}
                />
              </div>

              {(modalType === 'project' || modalType === 'task') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {modalType === 'project' && 'Вложить в проект (опционально)'}
                    {modalType === 'task' && 'Добавить к проекту/подпроекту'}
                  </label>
                  <select
                    value={selectedParent}
                    onChange={(e) => setSelectedParent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Не выбрано</option>
                    {getParentOptions().map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 flex space-x-3">
                <button
                  onClick={handleCreateSubmit}
                  disabled={!newItemName.trim() || (modalType === 'task' && !selectedParent)}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-md"
                >
                  Создать
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md"
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreateMenu && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setShowCreateMenu(false)}
        />
      )}

      <TaskCard
        task={selectedTask}
        isOpen={showTaskCard}
        onClose={handleTaskClose}
        onSave={handleTaskSave}
      />

      <MeetingCard
        meeting={selectedMeeting}
        isOpen={showMeetingCard}
        onClose={handleMeetingClose}
        onSave={handleMeetingSave}
        projects={projectsData}
      />
      </div>
    </RoleProvider>
  );
};

export default App;