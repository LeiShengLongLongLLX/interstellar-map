import React from 'react';
import { StarData } from '../types';
import { Rocket, X, LocateFixed, Globe, Search, Loader2, Sparkles } from 'lucide-react';

interface InterfaceProps {
  loading: boolean;
  stars: StarData[];
  selectedStar: StarData | null;
  onSelectStar: (star: StarData | null) => void;
  onRequestGenerate: () => void;
}

const Interface: React.FC<InterfaceProps> = ({ loading, stars, selectedStar, onSelectStar, onRequestGenerate }) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredStars = stars.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.englishName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-6 z-10">
      
      {/* Header */}
      <header className="pointer-events-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-xl text-white shadow-2xl min-w-[300px]">
           <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
             <Rocket className="text-blue-400" /> 星际旅行地图
           </h1>
           <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest flex items-center gap-2">
             <span>Interstellar 3D Atlas</span>
             <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
             <span>100 LY Range</span>
           </p>
        </div>
        
        {loading ? (
          <div className="bg-black/80 backdrop-blur-md text-blue-300 px-6 py-3 rounded-xl flex items-center gap-3 border border-blue-500/30 animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <Loader2 className="animate-spin w-5 h-5" />
            <span className="font-medium tracking-wide">正在解析深空天文数据...</span>
          </div>
        ) : (
          <button 
            onClick={onRequestGenerate}
            className="group bg-white/10 hover:bg-white/20 hover:scale-105 active:scale-95 transition-all backdrop-blur-md text-white px-5 py-3 rounded-xl border border-white/10 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-yellow-400 group-hover:rotate-12 transition-transform" />
            <span>刷新数据</span>
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden pt-6 gap-6 relative">
        
        {/* Left Sidebar: Star List */}
        {!loading && stars.length > 0 && (
          <aside className="pointer-events-auto w-64 md:w-80 flex flex-col gap-4 h-full max-h-[70vh] self-center transition-all duration-500 ease-out -translate-x-0">
             
             {/* Search Bar */}
             <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-3 flex items-center gap-2 shadow-lg focus-within:border-blue-500/50 transition-colors">
                <Search className="w-4 h-4 text-gray-400 ml-1" />
                <input 
                  type="text" 
                  placeholder="搜索恒星 (例如: 天狼星)..." 
                  className="bg-transparent border-none text-white text-sm focus:outline-none w-full placeholder-gray-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>

             {/* Scrollable List */}
             <div className="flex-1 overflow-y-auto bg-black/60 backdrop-blur-md border border-white/10 rounded-xl shadow-xl">
               {filteredStars.map(star => (
                 <button
                   key={star.id}
                   onClick={() => onSelectStar(star)}
                   className={`w-full text-left p-4 border-b border-white/5 hover:bg-white/10 transition-all flex justify-between items-center group
                     ${selectedStar?.id === star.id 
                       ? 'bg-blue-600/20 border-l-4 border-l-blue-500 pl-[13px]' 
                       : 'border-l-4 border-l-transparent'}`}
                 >
                   <div>
                     <div className={`font-medium transition-colors ${selectedStar?.id === star.id ? 'text-blue-300' : 'text-gray-200 group-hover:text-white'}`}>
                       {star.name}
                     </div>
                     <div className="text-xs text-gray-500 mt-0.5 font-mono">{star.englishName}</div>
                   </div>
                   <div className="flex flex-col items-end gap-1">
                      <div 
                        className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)]" 
                        style={{ backgroundColor: star.color }}
                      />
                      <span className="text-[10px] text-gray-600 font-mono">{star.distance.toFixed(0)} ly</span>
                   </div>
                 </button>
               ))}
               
               {filteredStars.length === 0 && (
                  <div className="p-8 text-center text-gray-500 text-sm flex flex-col items-center gap-2">
                    <Search className="w-8 h-8 opacity-20" />
                    未找到匹配的恒星
                  </div>
               )}
             </div>
          </aside>
        )}

        {/* Right Sidebar: Details Panel */}
        {selectedStar && (
          <aside className="pointer-events-auto absolute md:static bottom-0 right-0 w-full md:w-96 bg-black/80 backdrop-blur-xl border-t md:border border-white/10 p-6 md:rounded-2xl text-white shadow-2xl self-center mr-0 md:mr-4 animate-in slide-in-from-right-10 fade-in duration-300 z-20 max-h-[60vh] md:max-h-none overflow-y-auto">
             <div className="flex justify-between items-start mb-6">
               <div>
                 <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-300 to-amber-200">
                   {selectedStar.name}
                 </h2>
                 <h3 className="text-xs font-bold text-blue-500/80 uppercase tracking-widest mt-1">{selectedStar.englishName}</h3>
               </div>
               <button 
                  onClick={() => onSelectStar(null)} 
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
               >
                 <X className="w-5 h-5" />
               </button>
             </div>

             <div className="space-y-5">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 p-3 rounded-lg border border-white/5 hover:border-blue-500/30 transition-colors">
                    <span className="text-gray-500 block text-[10px] uppercase tracking-wider mb-1">地球距离 (Distance)</span>
                    <span className="text-xl font-mono text-blue-300">{selectedStar.distance.toFixed(2)} <span className="text-sm text-gray-500">ly</span></span>
                  </div>
                  <div className="bg-white/5 p-3 rounded-lg border border-white/5 hover:border-purple-500/30 transition-colors">
                    <span className="text-gray-500 block text-[10px] uppercase tracking-wider mb-1">光谱类型 (Class)</span>
                    <span className="text-xl font-mono text-purple-300">{selectedStar.spectralClass}</span>
                  </div>
                   <div className="bg-white/5 p-3 rounded-lg border border-white/5 hover:border-amber-500/30 transition-colors">
                    <span className="text-gray-500 block text-[10px] uppercase tracking-wider mb-1">半径 (Radius)</span>
                    <span className="text-xl font-mono text-amber-300">{selectedStar.radius} <span className="text-sm text-gray-500">R☉</span></span>
                  </div>
                   <div className="bg-white/5 p-3 rounded-lg border border-white/5 hover:border-green-500/30 transition-colors">
                    <span className="text-gray-500 block text-[10px] uppercase tracking-wider mb-1">位置 (RA/DEC)</span>
                    <span className="text-sm font-mono text-gray-300 flex flex-col">
                      <span>RA: {selectedStar.rightAscension.toFixed(0)}°</span>
                      <span>Dec: {selectedStar.declination.toFixed(0)}°</span>
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/10 p-4 rounded-xl border border-blue-500/20">
                  <p className="text-gray-200 leading-relaxed text-sm text-justify">
                    {selectedStar.description}
                  </p>
                </div>
                
                {/* Actions */}
                <div className="pt-2 flex gap-3">
                  <button className="flex-1 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2">
                    <LocateFixed className="w-4 h-4" /> 追踪目标
                  </button>
                  <button className="flex-1 bg-white/5 hover:bg-white/10 active:bg-white/15 text-gray-300 hover:text-white py-2.5 rounded-lg text-sm font-medium transition-all border border-white/10 flex items-center justify-center gap-2">
                    <Globe className="w-4 h-4" /> 详细资料
                  </button>
                </div>
             </div>
          </aside>
        )}
      </div>

      {/* Footer */}
      <footer className="pointer-events-auto p-4 text-center">
         <p className="text-[10px] text-gray-600 uppercase tracking-widest hover:text-gray-400 transition-colors cursor-default">
           Powered by Google Gemini 2.5 Flash • React Three Fiber • Tailwind
         </p>
      </footer>
    </div>
  );
};

export default Interface;