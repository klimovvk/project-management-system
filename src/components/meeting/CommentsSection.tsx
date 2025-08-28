import React, { useState } from 'react';
import { Send, Paperclip, Lock, Unlock } from 'lucide-react';
import { CommentData } from '../MeetingCard';

interface CommentsSectionProps {
  comments: CommentData[];
  currentUser: string;
  role: 'administrator' | 'participant';
  onAddComment: (comment: Omit<CommentData, 'id' | 'createdAt'>) => void;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  comments,
  currentUser,
  role,
  onAddComment
}) => {
  const [newComment, setNewComment] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    onAddComment({
      author: currentUser,
      text: newComment,
      attachments: attachments.length > 0 ? attachments : undefined,
      isPrivate: isPrivate && role === 'administrator'
    });

    setNewComment('');
    setAttachments([]);
    setIsPrivate(false);
  };

  const filteredComments = comments.filter(comment => {
    if (role === 'administrator') return true;
    return !comment.isPrivate;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Комментарии</h3>
        <span className="text-sm text-gray-500">{filteredComments.length} комментариев</span>
      </div>

      {/* Comments List */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {filteredComments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>Комментариев пока нет</p>
            <p className="text-sm">Будьте первым, кто оставит комментарий</p>
          </div>
        ) : (
          filteredComments.map(comment => (
            <div key={comment.id} className="flex space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {comment.author.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex-grow">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900">{comment.author}</span>
                  <span className="text-sm text-gray-500">{formatDate(comment.createdAt)}</span>
                  {comment.isPrivate && (
                    <div className="flex items-center space-x-1 text-orange-600">
                      <Lock className="w-3 h-3" />
                      <span className="text-xs">Приватный</span>
                    </div>
                  )}
                </div>
                <div className="mt-1">
                  <p className="text-gray-700">{comment.text}</p>
                  {comment.attachments && comment.attachments.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {comment.attachments.map((attachment, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800">
                          <Paperclip className="w-3 h-3" />
                          <span className="cursor-pointer hover:underline">{attachment}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Добавьте комментарий..."
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
          />
          <div className="absolute bottom-2 right-2 flex items-center space-x-2">
            {role === 'administrator' && (
              <button
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className={`p-1 rounded ${
                  isPrivate 
                    ? 'text-orange-600 hover:text-orange-700' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
                title={isPrivate ? 'Приватный комментарий' : 'Публичный комментарий'}
              >
                {isPrivate ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
              title="Прикрепить файл"
            >
              <Paperclip className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            {role === 'administrator' && isPrivate && (
              <div className="flex items-center space-x-1 text-orange-600">
                <Lock className="w-3 h-3" />
                <span>Комментарий будет видим только администраторам</span>
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            <span>Отправить</span>
          </button>
        </div>
      </form>
    </div>
  );
};