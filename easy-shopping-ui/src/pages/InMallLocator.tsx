import React from 'react';

interface InMallDetails {
  isInsideMall: boolean;
  mallName: string;
  floorNumber: string;
  landmark: string;
  walkingDirections: string;
}

interface InMallLocatorProps {
  details?: InMallDetails;
}

export const InMallLocator: React.FC<InMallLocatorProps> = ({ details }) => {
  // Mock data fallback if no props are passed yet
  const defaultDetails: InMallDetails = {
    isInsideMall: true,
    mallName: "Phoenix Marketcity, Viman Nagar",
    floorNumber: "Upper Ground Floor (UG)",
    landmark: "Near the North Atrium",
    walkingDirections: "Take the central escalator from the main entrance, turn left. The store is opposite Starbucks."
  };

  const currentDetails = details || defaultDetails;

  if (!currentDetails.isInsideMall) return null;

  return (
    <div style={{
      border: '2px solid #E60067', // Our Vibrant Magenta Theme Accent
      borderRadius: '12px',
      padding: '16px',
      backgroundColor: '#FFF0F5',
      margin: '16px 0',
      fontFamily: 'sans-serif'
    }}>
      <h3 style={{ margin: '0 0 8px 0', color: '#E60067', display: 'flex', alignItems: 'center', gap: '8px' }}>
        📍 Located inside {currentDetails.mallName}
      </h3>
      <div style={{ display: 'inline-block', backgroundColor: '#E60067', color: '#FFF', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', marginBottom: '12px' }}>
        Floor: {currentDetails.floorNumber}
      </div>
      <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#333' }}>
        <strong>🧭 How to find it:</strong> {currentDetails.landmark}
      </p>
      <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#666', lineHeight: '1.4' }}>
        {currentDetails.walkingDirections}
      </p>
      <button 
        onClick={() => alert("Mall Directory Feature Coming Soon!")}
        style={{
          width: '100%',
          backgroundColor: '#E60067',
          color: 'white',
          border: 'none',
          padding: '10px',
          borderRadius: '6px',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
      >
        View Full Mall Directory
      </button>
    </div>
  );
};