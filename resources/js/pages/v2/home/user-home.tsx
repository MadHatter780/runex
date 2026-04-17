import { usePage } from '@inertiajs/react';

import MainLayouts from '@/pages/v2/layouts/main-layouts';
import { type SharedData } from '@/types';

export default function UserHome() {
    const page = usePage<SharedData>();
    const userName = page.props.auth.user?.name ?? 'User';

    return (
        <MainLayouts optional="relative z-0">
            {/* <div className="absolute h-12 w-12 rounded-full border-3"></div> */}

            <main className="p-2">header bagus</main>
        </MainLayouts>
    );
}
