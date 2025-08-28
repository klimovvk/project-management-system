import React, { useState } from 'react';
import { Plus, Download, Eye, Upload, CheckCircle, Circle, FileText, Image, FileIcon } from 'lucide-react';
import { MaterialData } from '../MeetingCard';

interface MaterialsSectionProps {
  materials: MaterialData[];
  currentUser: string;
  role: 'administrator' | 'participant';
  onMaterialRead: (materialId: string) => void;
  onMaterialUpload: (file: File) => void;
}

export const MaterialsSection: React.FC<MaterialsSectionProps> = ({
  materials,
  currentUser,
  role,
  onMaterialRead,
  onMaterialUpload
}) => {
  const [dragOver, setDragOver] = useState(false);
  
  const getFileIcon = (type?: string) => {
    if (!type) return <FileIcon className="w-4 h-4" />;
    if (type.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (type.includes('pdf') || type.includes('document')) return <FileText className="w-4 h-4" />;
    return <FileIcon className="w-4 h-4" />;
  };

  const isReadByUser = (material: MaterialData) => {
    return material.readBy.includes(currentUser);
  };

  const getReadProgress = () => {
    if (materials.length === 0) return { read: 0, total: 0, percentage: 0 };
    const read = materials.filter(m => isReadByUser(m)).length;
    return { read, total: materials.length, percentage: Math.round((read / materials.length) * 100) };
  };

  const progress = getReadProgress();

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => onMaterialUpload(file));
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => onMaterialUpload(file));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Материалы</h3>
        <div className="flex items-center space-x-4">
          {role === 'participant' && (
            <div className="text-sm text-gray-600">
              Ознакомлено: {progress.read} из {progress.total}
            </div>
          )}
          {role === 'administrator' && materials.length > 0 && (
            <div className="flex items-center space-x-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                ></div>
              </div>
              <span className="text-sm text-gray-600">{progress.percentage}%</span>
            </div>
          )}
        </div>
      </div>

      {materials.length > 0 && (
        <div className="space-y-2">
          {materials.map(material => (
            <div key={material.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="flex items-center space-x-3">
                {getFileIcon(material.type)}
                <div>
                  <div className="font-medium text-gray-900">{material.name}</div>
                  <div className="text-sm text-gray-500">
                    {material.uploadedBy} • {material.uploadedAt}
                    {material.size && ` • ${material.size}`}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {role === 'participant' && (
                  <button
                    onClick={() => onMaterialRead(material.id)}
                    className={`flex items-center space-x-1 px-2 py-1 rounded text-sm ${
                      isReadByUser(material) 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {isReadByUser(material) ? <CheckCircle className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                    <span>{isReadByUser(material) ? 'Ознакомлен' : 'Отметить'}</span>
                  </button>
                )}
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
      >
        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-600 mb-2">Перетащите файлы сюда или</p>
        <label className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Выбрать файлы</span>
          <input
            type="file"
            multiple
            className="hidden"
            onChange={handleFileInput}
          />
        </label>
      </div>
    </div>
  );
};