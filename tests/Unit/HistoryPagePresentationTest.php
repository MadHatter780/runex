<?php

test('history page presents its controls in clear responsive sections', function () {
    $source = file_get_contents(
        dirname(__DIR__, 2).
            '/resources/js/pages/v2/kantor/pme/history.tsx',
    );

    expect($source)
        ->not->toBeFalse()
        ->toContain('Riwayat data monitoring untuk')
        ->toContain('id="history-export-title"')
        ->toContain('id="history-filter-title"')
        ->toContain('id="history-chart-settings-title"')
        ->toContain('md:grid-cols-2')
        ->toContain('snap-x snap-proximity')
        ->toContain('const hourlyChartDateGroups = useMemo')
        ->toContain('data-testid="history-date-month-groups"')
        ->toContain('history-month-${group.key}')
        ->toContain("month: 'long'")
        ->toContain("year: 'numeric'")
        ->toContain('sm:grid sm:snap-none sm:grid-cols-[repeat(auto-fill,2.75rem)]')
        ->toContain('h-11 w-11 shrink-0 snap-start')
        ->toContain('formatDayOfMonthLabel')
        ->toContain('Belum ada periode dipilih.')
        ->toContain('Filter aktif.')
        ->toContain('const defaultSecondaryParameters = chartSelectedParameters.slice(1)')
        ->toContain('new Set([')
        ->toContain('width={72}')
        ->toContain('formatMeasurementValue')
        ->toContain('minimumFractionDigits: 2')
        ->toContain('maximumFractionDigits: 2')
        ->toContain("notation: 'compact'")
        ->toContain('dark:bg-slate-950/80');
});
