import React from 'react';
import { X, MapPin, Globe } from 'lucide-react';

interface SelectedStoreChipProps {
  id: string;
  name: string;
  locality?: string;
  channel: 'in-store' | 'online';
  logoColor: string;
  onRemove: (id: string) => void;
}

const SelectedStoreChip: React.FC<SelectedStoreChipProps> = ({
  id,
  name,
  locality,
  channel,
  logoColor,
  onRemove,
}) => {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors"
      style={{
        backgroundColor: logoColor + '18',
        borderColor: logoColor + '40',
        color: logoColor,
      }}
    >
      {/* Channel icon */}
      {channel === 'online' ? (
        <Globe className="w-3 h-3" />
      ) : (
        <MapPin className="w-3 h-3" />
      )}

      <span className="max-w-[120px] truncate">{name}</span>

      {locality && (
        <span className="text-gray-400 truncate max-w-[80px]">· {locality}</span>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(id);
        }}
        className="ml-0.5 w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors"
        aria-label={`Remove ${name}`}
      >
        <X className="w-3 h-3" />
      </button>
    </span>
  );
};

export default SelectedStoreChip;