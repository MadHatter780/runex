import React from 'react';

import KpiCard from '../../home/kpi';

export type BreakdownKpiItem = {
    title: string;
    value: string;
    subtitle?: string;
    variant?: 'blue' | 'purple' | 'orange' | 'emerald';
    icon: React.ReactNode;
};

type BreakdownKpiCardsProps = {
    items: BreakdownKpiItem[];
};

export default function BreakdownKpiCards({ items }: BreakdownKpiCardsProps) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, idx) => (
                <KpiCard
                    key={`${item.title}-${idx}`}
                    title={item.title}
                    value={item.value}
                    subtitle={item.subtitle}
                    variant={item.variant ?? 'blue'}
                    icon={item.icon}
                />
            ))}
        </div>
    );
}
