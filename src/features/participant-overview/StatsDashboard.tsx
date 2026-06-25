import { useEffect, useState, useRef } from 'react';
import { Users, Award, Medal, Trophy } from 'lucide-react';
import type { Participant, UrkundenTyp } from '../../shared/types';

interface StatsDashboardProps {
  participants: Participant[];
}

interface StatCard {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  bgClass: string;
  stagger: string;
}

function useAnimatedCounter(target: number, duration = 800): number {
  const [count, setCount] = useState(0);
  const prevTarget = useRef(target);

  useEffect(() => {
    // Reset if target changes significantly (new data loaded)
    if (Math.abs(prevTarget.current - target) > 0) {
      prevTarget.current = target;
    }

    if (target === 0) {
      setCount(0);
      return;
    }

    let startTime: number | null = null;
    let rafId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return count;
}

function StatCardComponent({
  label,
  value,
  icon: Icon,
  colorClass,
  bgClass,
  stagger,
}: StatCard) {
  const animatedValue = useAnimatedCounter(value);

  return (
    <div
      className={`
        animate-fade-in-up ${stagger} opacity-0
        rounded-xl border border-dark-border/50
        bg-dark-surface/80 backdrop-blur-sm
        p-5 transition-all duration-300
        hover:border-dark-border hover:bg-dark-elevated/60
        hover:shadow-lg hover:shadow-black/20
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-muted truncate">
            {label}
          </p>
          <p className={`mt-2 text-3xl font-bold tracking-tight ${colorClass}`}>
            {animatedValue}
          </p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bgClass}`}>
          <Icon className={`h-5 w-5 ${colorClass}`} />
        </div>
      </div>
    </div>
  );
}

export default function StatsDashboard({ participants }: StatsDashboardProps) {
  const countByType = (typ: UrkundenTyp): number =>
    participants.filter((p) => p.urkunde === typ).length;

  const cards: StatCard[] = [
    {
      label: 'Teilnehmer gesamt',
      value: participants.length,
      icon: Users,
      colorClass: 'text-primary-light',
      bgClass: 'bg-primary/10',
      stagger: 'stagger-1',
    },
    {
      label: 'Ehrenurkunden',
      value: countByType('Ehrenurkunde'),
      icon: Award,
      colorClass: 'text-gold',
      bgClass: 'bg-gold/10',
      stagger: 'stagger-2',
    },
    {
      label: 'Siegerurkunden',
      value: countByType('Siegerurkunde'),
      icon: Medal,
      colorClass: 'text-silver',
      bgClass: 'bg-silver/10',
      stagger: 'stagger-3',
    },
    {
      label: 'Teilnahmeurkunden',
      value: countByType('Teilnahmeurkunde'),
      icon: Trophy,
      colorClass: 'text-bronze',
      bgClass: 'bg-bronze/10',
      stagger: 'stagger-4',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {cards.map((card) => (
        <StatCardComponent key={card.label} {...card} />
      ))}
    </div>
  );
}
