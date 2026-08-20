import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, UserX } from 'lucide-react';
import type { AttentionState } from '../types';

interface AttentionStatusCardProps {
  state: AttentionState;
}

export const AttentionStatusCard: React.FC<AttentionStatusCardProps> = ({ state }) => {
  const configs: Record<
    AttentionState,
    { icon: React.FC<{ className?: string }>; title: string; message: string; colorClass: string; bgClass: string }
  > = {
    FOCUSED: {
      icon: CheckCircle2,
      title: '🟢 Focused',
      message: "You're focused. Keep going!",
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-950/30 border-emerald-800/50'
    },
    DISTRACTED: {
      icon: AlertCircle,
      title: '🟡 Distracted',
      message: 'Your attention seems to be drifting.',
      colorClass: 'text-amber-400',
      bgClass: 'bg-amber-950/30 border-amber-800/50'
    },
    DROWSY: {
      icon: AlertTriangle,
      title: '🟠 Drowsy',
      message: 'You seem tired. Stay alert.',
      colorClass: 'text-orange-400',
      bgClass: 'bg-orange-950/30 border-orange-800/50'
    },
    AWAY: {
      icon: UserX,
      title: '🔴 Away',
      message: "We can't detect your face.",
      colorClass: 'text-rose-400',
      bgClass: 'bg-rose-950/30 border-rose-800/50'
    }
  };

  const current = configs[state];
  const IconComponent = current.icon;

  return (
    <div className={`flex items-start space-x-3 rounded-2xl border p-4 backdrop-blur-md transition-all ${current.bgClass}`}>
      <IconComponent className={`h-6 w-6 shrink-0 mt-0.5 ${current.colorClass}`} />
      <div>
        <h4 className={`text-sm font-bold ${current.colorClass}`}>{current.title}</h4>
        <p className="mt-0.5 text-xs text-slate-300 font-medium">{current.message}</p>
      </div>
    </div>
  );
};
