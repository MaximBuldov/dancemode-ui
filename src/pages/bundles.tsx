import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import {
  Button,
  Flex,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tag,
  Typography
} from 'antd';
import { ColumnsType } from 'antd/es/table';
import { BundleDrawer } from 'components';
import dayjs from 'dayjs';
import { useBundle } from 'hooks/useBundle';
import { CLASS_TIME_FORMAT, IBundle } from 'models';
import { useMemo, useState } from 'react';
import { bundleTitle, isBundleActive } from 'utils';

export const Bundles = () => {
  const { get, remove } = useBundle();
  const [showPast, setShowPast] = useState(false);
  const [editing, setEditing] = useState<IBundle>();
  const [creating, setCreating] = useState(false);

  const data = useMemo(
    () => (showPast ? get.data : get.data?.filter(isBundleActive)),
    [get.data, showPast]
  );
  const pastCount = get.data?.filter((b) => !isBundleActive(b)).length ?? 0;

  const columns: ColumnsType<IBundle> = [
    {
      title: 'Bundle',
      key: 'title',
      render: (_, record) => (
        <Space orientation="vertical" size={0}>
          <Typography.Text strong>{bundleTitle(record)}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            #{record.id}
            {!isBundleActive(record) && ' · past'}
          </Typography.Text>
        </Space>
      )
    },
    {
      title: 'Discount',
      dataIndex: 'discount',
      key: 'discount',
      width: 90,
      render: (el) => `$${el}`
    },
    {
      dataIndex: 'id',
      key: 'actions',
      width: 80,
      render: (id, record) => (
        <Space size={0} onClick={(e) => e.stopPropagation()}>
          <Button
            icon={<EditOutlined />}
            type="text"
            onClick={() => setEditing(record)}
          />
          <Popconfirm
            title="Delete this bundle?"
            description={bundleTitle(record)}
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => remove.mutate(id)}
          >
            <Button icon={<DeleteOutlined />} danger type="text" />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <Space orientation="vertical" style={{ width: '100%' }}>
      <Flex justify="space-between" align="center">
        <Space>
          <Switch size="small" checked={showPast} onChange={setShowPast} />
          <span>Show past bundles{pastCount > 0 && ` (${pastCount})`}</span>
        </Space>
        <Button type="primary" onClick={() => setCreating(true)}>
          Create bundle
        </Button>
      </Flex>
      <Table
        dataSource={data}
        columns={columns}
        loading={get.isFetching || remove.isPending}
        rowKey={(line) => line.id}
        size="small"
        pagination={false}
        // Tap a row to see its classes; editing is on the pencil button
        expandable={{
          expandRowByClick: true,
          showExpandColumn: false,
          expandedRowRender: (record) => <BundleClasses bundle={record} />
        }}
        onRow={() => ({ style: { cursor: 'pointer' } })}
      />
      <BundleDrawer
        isOpen={creating || !!editing}
        bundle={editing}
        onClose={() => {
          setEditing(undefined);
          setCreating(false);
        }}
      />
    </Space>
  );
};

const BundleClasses = ({ bundle }: { bundle: IBundle }) => (
  <Flex orientation="vertical" gap={4}>
    {bundle.products.map((el) => {
      const date = dayjs(el.date_time);
      return (
        <Flex key={el.id} gap="small" align="baseline" wrap>
          <Typography.Text
            type={date.isAfter(dayjs()) ? undefined : 'secondary'}
            style={{ whiteSpace: 'nowrap' }}
          >
            {date.format(`ddd MM/DD ${CLASS_TIME_FORMAT}`)}
          </Typography.Text>
          <Typography.Text type="secondary">{el.name}</Typography.Text>
          {el.is_canceled && <Tag color="red">canceled</Tag>}
        </Flex>
      );
    })}
  </Flex>
);
