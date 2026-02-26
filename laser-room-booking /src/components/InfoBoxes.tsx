import React from 'react';
import { LAB_PROTOCOLS, EQUIPMENT_LIST } from '../types';
import { Shield, List } from 'lucide-react';

export const InfoBoxes: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
      {/* Lab Protocols */}
      <div className="bg-white border-2 border-black p-6 rounded-2xl">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={20} />
          <h3 className="font-black uppercase tracking-tight">Lab Protocols</h3>
        </div>
        <div className="space-y-4">
          {LAB_PROTOCOLS.map((protocol, idx) => (
            <div key={idx} className="flex gap-4">
              <span className="font-mono text-xs font-bold opacity-30">{(idx + 1).toString().padStart(2, '0')}</span>
              <p className="text-sm leading-relaxed">{protocol}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Equipment List */}
      <div className="bg-white border-2 border-black p-6 rounded-2xl">
        <div className="flex items-center gap-2 mb-4">
          <List size={20} />
          <h3 className="font-black uppercase tracking-tight">Equipment List</h3>
        </div>
        <ul className="space-y-2">
          {EQUIPMENT_LIST.map((item, idx) => (
            <li key={idx} className="flex items-center gap-3 text-sm">
              <div className="w-1.5 h-1.5 bg-black rounded-full" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
