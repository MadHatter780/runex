import {
    DownloadOutlined,
    FileExcelOutlined,
    FilePdfOutlined,
    FileWordOutlined,
} from '@ant-design/icons';

export default function DownloadCard() {
    const downloadButtons = [
        {
            key: 'excel',
            title: 'Excel',
            subtitle: 'Spreadsheet data',
            icon: <FileExcelOutlined />,
            classes:
                'border-emerald-200/60 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15',
        },
        {
            key: 'pdf',
            title: 'PDF',
            subtitle: 'Laporan siap cetak',
            icon: <FilePdfOutlined />,
            classes:
                'border-rose-200/60 bg-rose-500/10 text-rose-700 hover:bg-rose-500/15',
        },
        {
            key: 'word',
            title: 'Word',
            subtitle: 'Dokumen ringkas',
            icon: <FileWordOutlined />,
            classes:
                'border-sky-200/60 bg-sky-500/10 text-sky-700 hover:bg-sky-500/15',
        },
    ];
    return (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 p-5 shadow-[0_18px_50px_-30px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/70">
            <div className="pointer-events-none absolute -top-24 -right-20 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-sky-400/10 blur-3xl" />
            <div className="relative flex items-center justify-between">
                <div>
                    <div className="text-sm font-semibold text-slate-900">
                        Download Laporan
                    </div>
                    <div className="text-xs text-slate-500">
                        Pilih format file yang diinginkan
                    </div>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white">
                    <DownloadOutlined />
                </div>
            </div>
            <div className="relative mt-4 grid gap-3 sm:grid-cols-3">
                {downloadButtons.map((item) => (
                    <button
                        key={item.key}
                        type="button"
                        className={[
                            'group flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition',
                            'hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-18px_rgba(15,23,42,0.4)]',
                            item.classes,
                        ].join(' ')}
                    >
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-lg shadow-sm ring-1 ring-slate-200/60">
                            {item.icon}
                        </span>
                        <span className="flex flex-col">
                            <span>{item.title}</span>
                            <span className="text-[11px] font-normal text-slate-500 group-hover:text-slate-600">
                                {item.subtitle}
                            </span>
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
