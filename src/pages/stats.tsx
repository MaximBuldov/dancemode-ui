import { useQuery } from '@tanstack/react-query';
import {
  Card,
  Col,
  Descriptions,
  Empty,
  Row,
  Segmented,
  Skeleton,
  Space,
  Statistic,
  Table,
  Typography
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ClassFill, RevenueChart, StudentsChart } from 'components/stats';
import dayjs from 'dayjs';
import {
  IKeys,
  IStatsAtRisk,
  IStatsCoupon,
  IStatsStudent,
  IStatsTopStudent
} from 'models';
import { useState } from 'react';
import { statsService } from 'services';

const fullName = (s: IStatsStudent) => `${s.first_name} ${s.last_name}`;
const money = (value: number) => `$${Math.round(value).toLocaleString()}`;

const Contacts = ({ student }: { student: IStatsStudent }) => (
  <Descriptions size="small" column={1}>
    <Descriptions.Item label="Insta">
      <Typography.Link
        href={`https://instagram.com/${student.instagram}`}
        target="_blank"
      >
        {student.instagram}
      </Typography.Link>
    </Descriptions.Item>
    <Descriptions.Item label="Phone">
      <Typography.Link href={`tel:${student.billing_phone}`}>
        {student.billing_phone}
      </Typography.Link>
    </Descriptions.Item>
    <Descriptions.Item label="Email">
      <Typography.Link href={`mailto:${student.email}`}>
        {student.email}
      </Typography.Link>
    </Descriptions.Item>
  </Descriptions>
);

const atRiskColumns: ColumnsType<IStatsAtRisk> = [
  { title: 'Student', key: 'name', render: (_, el) => fullName(el) },
  {
    title: 'Last class',
    key: 'last',
    render: (_, el) => (
      <>
        {dayjs(el.last_visit).format('MM/DD')}{' '}
        <Typography.Text type="secondary">({el.days_since}d)</Typography.Text>
      </>
    )
  },
  { title: 'Classes', dataIndex: 'visits', key: 'visits', align: 'right' }
];

const topColumns: ColumnsType<IStatsTopStudent> = [
  { title: '#', key: 'rank', width: 32, render: (_, __, i) => i + 1 },
  { title: 'Student', key: 'name', render: (_, el) => fullName(el) },
  { title: 'Classes', dataIndex: 'visits', key: 'visits', align: 'right' },
  {
    title: 'Paid',
    dataIndex: 'spent',
    key: 'spent',
    align: 'right',
    render: money
  }
];

const couponColumns: ColumnsType<IStatsCoupon> = [
  { title: 'Code', dataIndex: 'code', key: 'code' },
  { title: 'Uses', dataIndex: 'uses', key: 'uses', align: 'right' },
  {
    title: 'Discount',
    dataIndex: 'discount',
    key: 'discount',
    align: 'right',
    render: money
  },
  {
    title: 'Paid',
    dataIndex: 'revenue',
    key: 'revenue',
    align: 'right',
    render: money
  }
];

const changeVsPrevious = (current?: number, previous?: number) => {
  if (!previous || current === undefined) return undefined;
  return Math.round(((current - previous) / previous) * 100);
};

export const Stats = () => {
  const [months, setMonths] = useState(6);
  const { data, isPending } = useQuery({
    queryFn: () => statsService.get(months),
    queryKey: [IKeys.STATS, months],
    staleTime: 1000 * 60 * 5,
    meta: { errorMessage: 'Could not load statistics' }
  });

  const revenueNow = data?.revenue.at(-1);
  const revenuePrev = data?.revenue.at(-2);
  const revenueChange = changeVsPrevious(revenueNow?.total, revenuePrev?.total);
  const studentsNow = data?.activeStudents.at(-1);

  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      <Segmented
        block
        value={months}
        onChange={setMonths}
        options={[
          { label: '3 months', value: 3 },
          { label: '6 months', value: 6 },
          { label: '12 months', value: 12 }
        ]}
      />

      {isPending || !data ? (
        <Skeleton active />
      ) : (
        <>
          <Row gutter={12}>
            <Col span={8}>
              <Card size="small">
                <Statistic
                  title="Revenue"
                  value={money(revenueNow?.total ?? 0)}
                />
                {revenueChange !== undefined && (
                  <Typography.Text
                    type={revenueChange >= 0 ? 'success' : 'danger'}
                    style={{ fontSize: 12 }}
                  >
                    {revenueChange >= 0 ? '+' : ''}
                    {revenueChange}% vs prev
                  </Typography.Text>
                )}
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small">
                <Statistic title="Students" value={studentsNow?.total ?? 0} />
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {studentsNow?.new ?? 0} new
                </Typography.Text>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small">
                <Statistic title="At risk" value={data.atRisk.length} />
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  stopped coming
                </Typography.Text>
              </Card>
            </Col>
          </Row>

          <Card size="small" title="Revenue by month">
            <RevenueChart data={data.revenue} />
          </Card>

          <Card size="small" title="Active students">
            <StudentsChart data={data.activeStudents} />
          </Card>

          <Card size="small" title="Class fill">
            {data.classes.sessions.length ? (
              <ClassFill {...data.classes} />
            ) : (
              <Empty description="No classes in this period" />
            )}
          </Card>

          <Card
            size="small"
            title="At risk"
            extra={
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                3+ classes, none in 30+ days
              </Typography.Text>
            }
          >
            <Table
              size="small"
              dataSource={data.atRisk}
              columns={atRiskColumns}
              rowKey="id"
              pagination={{ pageSize: 10, hideOnSinglePage: true }}
              locale={{ emptyText: 'Everyone is still coming 🎉' }}
              expandable={{
                expandedRowRender: (el) => <Contacts student={el} />,
                expandRowByClick: true
              }}
            />
          </Card>

          <Card size="small" title="Top students">
            <Table
              size="small"
              dataSource={data.topStudents}
              columns={topColumns}
              rowKey="id"
              pagination={false}
              expandable={{
                expandedRowRender: (el) => <Contacts student={el} />,
                expandRowByClick: true
              }}
            />
          </Card>

          <Card size="small" title="Coupons">
            <Table
              size="small"
              dataSource={data.coupons}
              columns={couponColumns}
              rowKey="id"
              pagination={{ pageSize: 10, hideOnSinglePage: true }}
              locale={{ emptyText: 'No coupons used in this period' }}
            />
          </Card>
        </>
      )}
    </Space>
  );
};
