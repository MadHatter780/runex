<?php

test('mqtt hook logs websocket lifecycle and incoming payload diagnostics', function () {
    $source = file_get_contents(
        dirname(__DIR__, 2).'/resources/js/hooks/use-mqtt-current.ts',
    );

    expect($source)
        ->not->toBeFalse()
        ->toContain('MQTT WS connecting')
        ->toContain('MQTT WS connected')
        ->toContain('MQTT subscribed')
        ->toContain('MQTT message received')
        ->toContain('MQTT payload ignored')
        ->toContain('MQTT payload throttled')
        ->toContain('MQTT WS reconnecting')
        ->toContain('MQTT WS offline')
        ->toContain('MQTT WS closed')
        ->toContain('MQTT WS error')
        ->toContain('MQTT WS disconnecting');
});
