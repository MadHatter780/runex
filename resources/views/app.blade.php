<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    {{-- Inline script to detect system dark mode preference and apply it immediately --}}
    <script>
        (function() {
            const appearance = '{{ $appearance ?? 'system' }}';

            if (appearance === 'system') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                if (prefersDark) {
                    document.documentElement.classList.add('dark');
                }
            }
        })();
    </script>

    {{-- Inline style to set the HTML background color based on our theme in app.css --}}
    <style>
        html {
            background-color: oklch(1 0 0);
        }

        html.dark {
            background-color: oklch(0.145 0 0);
        }
    </style>
    @routes
    @php
        $initialTitle = $page['props']['headerName']
            ?? $page['props']['title']
            ?? \Illuminate\Support\Str::of($page['component'] ?? '')
                ->afterLast('/')
                ->replace('-', ' ')
                ->headline();

        if (blank($initialTitle)) {
            $initialTitle = config('app.name', 'RUNEX');
        }
    @endphp
    <title inertia>{{ $initialTitle }}</title>

    <link rel="icon" href="/runex.svg" type="image/svg+xml">
    <link rel="shortcut icon" href="/runex.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">

    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

    @viteReactRefresh
    @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
    @inertiaHead
</head>

<body class="font-sans antialiased">
    @php
        $__inertiaSsrResponse = app(\Inertia\Ssr\SsrState::class)->setPage($page)->dispatch();
    @endphp

    @if ($__inertiaSsrResponse)
        {!! $__inertiaSsrResponse->body !!}
    @else
        <script data-page="app" type="application/json">{!! json_encode($page) !!}</script>
        <div id="app" data-page="{{ json_encode($page) }}"></div>
    @endif
</body>

</html>
