import React, { useState, useEffect } from 'react';
import StarScene from './components/StarScene';
import Interface from './components/Interface';
import { fetchStarData } from './services/geminiService';
import { StarData } from './types';

const App: React.FC = () => {
  const [stars, setStars] = useState<StarData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedStarId, setSelectedStarId] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // In a real scenario, we might cache this data or retry on failure
      const data = await fetchStarData();
      setStars(data);
    } catch (error) {
      console.error("Failed to load stars", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleGenerate();
  }, []);

  const selectedStar = stars.find(s => s.id === selectedStarId) || null;

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <StarScene 
          stars={stars} 
          selectedStarId={selectedStarId} 
          onSelectStar={(star) => setSelectedStarId(star ? star.id : null)} 
        />
      </div>

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <Interface 
          loading={loading} 
          stars={stars} 
          selectedStar={selectedStar} 
          onSelectStar={(star) => setSelectedStarId(star ? star.id : null)}
          onRequestGenerate={handleGenerate}
        />
      </div>
    </div>
  );
};

export default App;