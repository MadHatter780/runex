<?php

test('lokasi map exposes an accessible fullscreen control', function () {
    $source = file_get_contents(
        dirname(__DIR__, 2).
            '/resources/js/pages/v2/master-data/lokasi/map.tsx',
    );

    expect($source)
        ->not->toBeFalse()
        ->toContain('requestFullscreen()')
        ->toContain("'fullscreenchange'")
        ->toContain('.lokasi-map-panel:fullscreen')
        ->toContain('window.requestAnimationFrame(resizeMap)')
        ->toContain("'Tampilkan peta layar penuh'")
        ->toContain("'Keluar dari layar penuh'");
});
