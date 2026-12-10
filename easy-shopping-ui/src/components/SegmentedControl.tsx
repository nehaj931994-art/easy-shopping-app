import React from 'react';

interface SegmentedControlProps {
  active: string;
  onChange: (value: string) => void;
  labels: string[];
}

const SegmentedControl: React.FC<SegmentedControlProps> = ({ active, onChange, labels }) => {
  return (
    <div className="inline-flex rounded-xl bg-gray-100 p-1 w-full max-w-md mx-auto">
      {labels.map((label, index) => {
        const value = index === 0 ? 'in-store' : index === 1 ? 'brands' : 'online';
        const isActive = active === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={`
              flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all duration-200
              ${isActive
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
              }
            `}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedControl;