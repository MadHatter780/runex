import { Flex, Spin } from 'antd';

const Loadings = () => (
    <>
        <style>
            {`
                .local-white-spin .ant-spin-dot-item {
                    background-color: white !important;
                }
            `}
        </style>

        <Flex
            align="center"
            justify="center"
            vertical
            gap="small"
            className="local-white-spin h-full w-full"
            style={{ color: 'white' }}
        >
            <Spin size="large" />
            <div
                className="mt-3"
                style={{ color: 'white', fontSize: '16px', fontWeight: 500 }}
            >
                Loading...
            </div>
        </Flex>
    </>
);

export default Loadings;
