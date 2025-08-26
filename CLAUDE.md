# Контекст для Claude Code

Проект - система управления проектами на React + TypeScript + Vite. Полностью настроен для Claude Code.

## Технический стек
- **React 18 + TypeScript** (строгая типизация)
- **Vite** - сборщик и dev-сервер  
- **Tailwind CSS** - все стили
- **Lucide React** - иконки

## Команды
```bash
npm run dev        # Запуск dev сервера
npm run build      # Продакшен сборка
npm run lint       # Проверка кода
```

### Ключевой функционал
- **Система задач** - 26+ полей, полные карточки
- **Календарь** - день/неделя/месяц, кликабельные события
- **Совещания** - подробные карточки с участниками
- **Проекты** - иерархия с подпроектами
- **Дашборд** - статистика и обзор

### Принципы архитектуры
- **Централизованное состояние** - App.tsx (1000+ строк)
- **TypeScript strict** - noImplicitAny, интерфейсы
- **Tailwind-first** - никаких кастомных CSS
- **Переиспользуемые компоненты**

## Структура данных

### TaskData интерфейс (26 полей):
```typescript
interface TaskData {
  id: string; name: string; description: string;
  startDate: string; startTime: string; deadline: string; duration: string;
  assignee: string; creator: string; participants: string[]; watchers: string[];
  priority: string; project: string; status: string; 
  reminderTime: string; color: string; repeatType: string;
  plannedHours: string; actualHours: string;
  expectedResult: string; acceptanceCriteria: string[];
  subtasks: string[]; relatedTasks: string[]; tags: string[];
  notifyChanges: boolean; sendProgress: boolean; remindDeadline: boolean;
}
```

### MeetingData интерфейс:
```typescript  
interface MeetingData {
  id: string; name: string; type: 'Стратегическое' | 'Рабочее';
  startDate: string; startTime: string; endDate: string; endTime: string;
  duration: string; timezone: string;
  calendar: { name: string; color: string; };
  repeatType: string; location: string; participants: string[];
  description: string; reminders: string[]; eventColor: string;
  busyStatus: 'Занят' | 'Под вопросом' | 'Свободен';
  notifyParticipants: boolean; projectId?: string; subprojectId?: string;
}
```

## Компоненты

### Реализованные:
- **App.tsx** (1000+ строк) - главная логика
- **TaskCard.tsx** (420+ строк) - редактирование задач
- **MeetingCard.tsx** (500+ строк) - редактирование совещаний  
- **DayView.tsx** (200+ строк) - дневной календарь
- **WeekView.tsx** (300+ строк) - недельный календарь
- **MonthView.tsx** (200+ строк) - месячный календарь

### Ветка refactoring
- Удален неиспользуемый код и файлы
- Карточки только в режиме редактирования
- Очищено неиспользуемое состояние

### Claude Code настройка
- Автоматическое логирование (.claude/logs/)
- Кросс-платформенные хуки
- UTF-8 совместимость

## Быстрый старт для новых сессий

1. **Архитектура**: React 18 + TypeScript + Tailwind
2. **Центральный файл**: App.tsx (1000+ строк)
3. **5 компонентов**: TaskCard, MeetingCard, DayView, WeekView, MonthView
4. **Типизация**: TaskData (26 полей), MeetingData (15+ полей)
5. **Стили**: только Tailwind CSS, никаких кастомных классов