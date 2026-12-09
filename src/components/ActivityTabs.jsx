import React from 'react';
import { BookOpen, Sliders, Music, CheckCircle2 } from 'lucide-react';

const ACTIVITIES = [
  { id: 'learn', label: '1. Learn', subtitle: 'Why it sounds like this', Icon: BookOpen },
  { id: 'manipulate', label: '2. Manipulate', subtitle: 'Change notes & hear it', Icon: Sliders },
  { id: 'use', label: '3. Use', subtitle: 'Apply in real music', Icon: Music },
];

export default function ActivityTabs({ activeTab, onChange, progress = {} }) {
  return (
    <div className="activity-tabs" role="tablist" aria-label="Learning Activity">
      {ACTIVITIES.map(({ id, label, subtitle, Icon }) => {
        const isActive = activeTab === id;
        const isDone = Boolean(progress[id]);
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`activity-tab ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
            onClick={() => onChange(id)}
          >
            <Icon size={16} className="activity-tab-icon" />
            <div className="activity-tab-text">
              <span className="activity-tab-title">{label}</span>
              <span className="activity-tab-sub">{subtitle}</span>
            </div>
            {isDone && <CheckCircle2 size={15} className="activity-done-icon" />}
          </button>
        );
      })}
    </div>
  );
}
