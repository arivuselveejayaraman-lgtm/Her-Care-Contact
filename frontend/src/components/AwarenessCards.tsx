import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarHeart, Droplets, Megaphone, ShieldPlus } from 'lucide-react';
import { AwarenessCardItem } from '../types';

interface Props {
  cards: AwarenessCardItem[];
}

const cardStyles = {
  pink: {
    wrap: 'bg-[#FDF2F7] border-rose-200/70',
    iconWrap: 'bg-[#F7D8E6] text-rose-700',
    Icon: Droplets,
  },
  lavender: {
    wrap: 'bg-[#F5F0FE] border-violet-200/70',
    iconWrap: 'bg-[#E9DDFC] text-violet-700',
    Icon: CalendarHeart,
  },
  mint: {
    wrap: 'bg-[#EFFAF5] border-emerald-200/70',
    iconWrap: 'bg-[#DDF3EA] text-emerald-700',
    Icon: ShieldPlus,
  },
};

export const AwarenessCards: React.FC<Props> = ({ cards }) => {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#073B45]" />
            <h2 className="text-base sm:text-lg font-bold text-[#172554]">
              Today&apos;s Women&apos;s Health Awareness
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-600">
            Approved Resources
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {cards.map((card) => {
            const style = cardStyles[card.theme];
            const Icon = style.Icon;
            return (
              <div
                key={card.id}
                className={`rounded-2xl border p-3.5 transition-all hover:shadow-sm ${style.wrap}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#172554]">{card.title}</h3>
                      <Link
                        to={`/topics/${card.topicSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#073B45] hover:underline shrink-0"
                      >
                        Read More
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{card.summary}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                      <span className="font-semibold text-[#073B45]">{card.keyFact}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-slate-500">Source: {card.source}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
