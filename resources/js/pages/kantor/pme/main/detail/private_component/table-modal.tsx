import { Modal } from 'antd';

import { VoltageDaily } from '@/pages/kantor/pme/main/breakdown/components/types';
import VoltageTableCard from '@/pages/kantor/pme/main/detail/private_component/table';

type TableModalProps = {
    open: boolean;
    onClose: () => void;
    data: VoltageDaily[];
    loading?: boolean;
    onQuery?: (payload: {
        page: number;
        search?: string;
        status?: 'all' | 'low' | 'normal' | 'high';
        sortBy?: 'time' | 'voltage' | 'status';
        sortDir?: 'asc' | 'desc';
    }) => void;
    pagination?: {
        currentPage: number;
        totalPages: number;
        perPage: number;
        total: number;
    };
    filters?: {
        search?: string;
        status?: 'all' | 'low' | 'normal' | 'high';
        sortBy?: 'time' | 'voltage' | 'status';
        sortDir?: 'asc' | 'desc';
        perPage?: number;
        rangeActive?: boolean;
        startDate?: string;
        startTime?: string;
        endDate?: string;
        endTime?: string;
    };
};

export default function TableModal({
    open,
    onClose,
    data,
    loading,
    onQuery,
    pagination,
    filters,
}: TableModalProps) {
    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width="90%"
            centered
            title="Tabel Voltage (Full)"
        >
            <div className="max-h-[70vh] overflow-auto">
                <VoltageTableCard
                    data={data}
                    pageSize={20}
                    loading={loading}
                    onQuery={onQuery}
                    pagination={pagination}
                    filters={filters}
                />
            </div>
        </Modal>
    );
}
