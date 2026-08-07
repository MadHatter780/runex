<?php

test('three phase monitoring uses the default layout in fullscreen while hiding time lapse', function () {
    $source = file_get_contents(
        dirname(__DIR__, 2).
            '/resources/js/pages/v2/three_phase/three-phase.tsx',
    );

    expect($source)
        ->not->toBeFalse()
        ->toContain('document.documentElement.requestFullscreen()')
        ->toContain("'fullscreenchange'")
        ->toContain('const TV_LAYOUT_IS_ENABLED = false;')
        ->toContain('const TIME_LAPSE_IS_VISIBLE = false;')
        ->toContain('!TIME_LAPSE_IS_VISIBLE')
        ->toContain("? 'hidden'")
        ->toContain('TV_LAYOUT_IS_ENABLED && isFullscreen && isAutoFitEnabled')
        ->toContain('TV_LAYOUT_IS_ENABLED && isSettingsOpen')
        ->toContain('data-testid="monitoring-floating-menu"')
        ->toContain('data-testid="realtime-hour-badge"')
        ->toContain('motion-reduce:animate-none')
        ->toContain('tracking-[0.14em]')
        ->toContain('tabular-nums')
        ->toContain('aria-expanded={isFloatingMenuOpen}')
        ->toContain('Buka settings tampilan TV')
        ->toContain('Auto Fit tanpa scroll')
        ->toContain('data-tv-panel="time-lapse"')
        ->toContain('data-tv-panel="daily-kwh"')
        ->toContain('data-tv-panel="power-summary"')
        ->toContain('data-tv-panel="phase-charts"')
        ->toContain('data-tv-panel="phase-metrics"')
        ->not->toContain('scale(${dashboardScale})')
        ->not->toContain('2xl:h-[250px]')
        ->not->toContain('2xl:h-[150px]')
        ->toContain('TV_DISPLAY_PREFERENCE_KEY')
        ->toContain('TV 43–55″')
        ->toContain('Monitor Custom')
        ->toContain('formatAspectRatio')
        ->toContain('Lebar resolusi custom')
        ->toContain('Tinggi resolusi custom')
        ->toContain('aria-pressed={isFullscreen}')
        ->toContain("'Buka fullscreen monitoring tiga fase'")
        ->toContain("'Keluar dari fullscreen monitoring tiga fase'");
});
