import { FileText, Video, HelpCircle, Download, Eye } from 'lucide-react';
import type { StudyMaterial } from '../context/AppContext';

interface MaterialCardProps {
  material: StudyMaterial;
}

export default function MaterialCard({ material }: MaterialCardProps) {
  const getIcon = () => {
    switch (material.type) {
      case 'PDF':
        return <FileText className="w-6 h-6" />;
      case 'Video':
        return <Video className="w-6 h-6" />;
      case 'MCQ':
        return <HelpCircle className="w-6 h-6" />;
      default:
        return <FileText className="w-6 h-6" />;
    }
  };

  const getTypeColor = () => {
    switch (material.type) {
      case 'PDF':
        return 'bg-red-100 text-red-600';
      case 'Video':
        return 'bg-purple-100 text-purple-600';
      case 'MCQ':
        return 'bg-blue-100 text-blue-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Thumbnail */}
      <div className="relative h-40 overflow-hidden">
        <img
          src={material.thumbnail}
          alt={material.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        
        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <div className={`flex items-center space-x-1 px-3 py-1.5 rounded-full ${getTypeColor()}`}>
            {getIcon()}
            <span className="text-xs font-semibold">{material.type}</span>
          </div>
        </div>

        {/* Info Overlay */}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center justify-between text-white text-sm">
            <span>{material.subject}</span>
            <span>{material.class}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
          {material.title}
        </h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">
          {material.description}
        </p>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center space-x-1">
            <Download className="w-4 h-4" />
            <span>{material.downloads.toLocaleString()} downloads</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          className="w-full py-2.5 rounded-lg font-medium flex items-center justify-center space-x-2 transition-all bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
        >
          <Eye className="w-4 h-4" />
          <span>View / Download</span>
        </button>
      </div>
    </div>
  );
}
