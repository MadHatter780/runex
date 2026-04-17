import '../css/app.css';

import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { initializeTheme } from './hooks/use-appearance';

const appName = import.meta.env.VITE_APP_NAME || 'RUNEX';
const appId = 'app';
const pages = import.meta.glob<{ default: ResolvedComponent }>(
    './pages/**/*.tsx',
);

function resolveInitialPage() {
    if (typeof document === 'undefined') {
        return undefined;
    }

    const script = document.querySelector<HTMLScriptElement>(
        `script[data-page="${appId}"][type="application/json"]`,
    );

    if (script?.textContent) {
        return JSON.parse(script.textContent);
    }

    const legacyPage = document.getElementById(appId)?.dataset.page;

    if (legacyPage) {
        return JSON.parse(legacyPage);
    }

    return undefined;
}

createInertiaApp({
    id: appId,
    page: resolveInitialPage(),
    title: (title) => {
        if (title) {
            return title;
        }

        if (typeof document !== 'undefined' && document.title) {
            return document.title;
        }

        return appName;
    },
    resolve: (name) =>
        resolvePageComponent<{ default: ResolvedComponent }>(
            `./pages/${name}.tsx`,
            pages,
        ).then((module) => module.default),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <StrictMode>
                <App {...props} />
            </StrictMode>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
