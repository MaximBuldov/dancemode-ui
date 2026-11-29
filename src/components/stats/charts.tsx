import { Card, Col, Progress, Row, Typography, theme } from 'antd';
import dayjs from 'dayjs';
import {
  IStatsActiveStudents,
  IStatsClassSession,
  IStatsClassSummary,
  IStatsRevenue
} from 'models';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const CHART_HEIGHT = 220;
const monthLabel = (month: string) => dayjs(`${month}-01`).format('MMM');
const money = (value: number) => `$${Math.round(value).toLocaleString()}`;

const useClassColors = () => {
  const { token } = theme.useToken();
  return [token.magenta5, token.blue5, token.gold5, token.cyan5, token.purple5];
};

export const RevenueChart = ({ data }: { data: IStatsRevenue[] }) => {
  const { token } = theme.useToken();
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <BarChart data={data} margin={{ left: -10, right: 0 }}>
        <CartesianGrid vertical={false} stroke={token.colorBorderSecondary} />
        <XAxis dataKey="month" tickFormatter={monthLabel} fontSize={12} />
        <YAxis fontSize={12} tickFormatter={(v) => `$${v}`} />
        <Tooltip
          labelFormatter={(m) => dayjs(`${m}-01`).format('MMMM YYYY')}
          formatter={(value) => money(Number(value))}
        />
        <Legend iconType="circle" iconSize={8} />
        <Bar
          dataKey="stripe"
          name="Card"
          stackId="revenue"
          fill={token.colorPrimary}
        />
        <Bar
          dataKey="cash"
          name="Cash"
          stackId="revenue"
          fill={token.colorPrimaryBorder}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export const StudentsChart = ({ data }: { data: IStatsActiveStudents[] }) => {
  const { token } = theme.useToken();
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <BarChart data={data} margin={{ left: -25, right: 0 }}>
        <CartesianGrid vertical={false} stroke={token.colorBorderSecondary} />
        <XAxis dataKey="month" tickFormatter={monthLabel} fontSize={12} />
        <YAxis allowDecimals={false} fontSize={12} />
        <Tooltip labelFormatter={(m) => dayjs(`${m}-01`).format('MMMM YYYY')} />
        <Legend iconType="circle" iconSize={8} />
        <Bar
          dataKey="returning"
          name="Returning"
          stackId="students"
          fill={token.colorPrimary}
        />
        <Bar
          dataKey="new"
          name="New"
          stackId="students"
          fill={token.colorSuccess}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

interface ClassFillProps {
  summary: IStatsClassSummary[];
  sessions: IStatsClassSession[];
}

export const ClassFill = ({ summary, sessions }: ClassFillProps) => {
  const { token } = theme.useToken();
  const colors = useClassColors();
  const colorOf = (categoryId: number) =>
    colors[
      summary.findIndex((c) => c.category_id === categoryId) % colors.length
    ];
  const keyOf = (categoryId: number) => `c${categoryId}`;

  // One row per class day, one bar per category; classes of the same
  // category on the same day add up
  const days = new Map<string, Record<string, number>>();
  for (const s of sessions) {
    const day = dayjs(s.date_time).format('MM/DD');
    const counts = days.get(day) ?? {};
    const add = (field: string, value: number) =>
      (counts[field] = (counts[field] ?? 0) + value);
    const key = keyOf(s.category_id);
    add(key, s.booked);
    add(`${key}__capacity`, s.capacity);
    add(`${key}__wait`, s.wait_list);
    days.set(day, counts);
  }
  const data = [...days.entries()].map(([day, counts]) => ({ day, ...counts }));

  return (
    <>
      <Row gutter={[12, 12]}>
        {summary.map((c) => (
          <Col span={24 / Math.min(summary.length, 2)} key={c.category_id}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Typography.Text strong>{c.name}</Typography.Text>
              <div style={{ margin: '8px 0' }}>
                <Progress
                  type="circle"
                  size={80}
                  percent={Math.round(c.fill_rate * 100)}
                  strokeColor={colorOf(c.category_id)}
                />
              </div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                avg {c.avg_booked} of {c.avg_capacity} seats
                <br />
                sold out {c.sold_out} of {c.sessions}
                {!!c.wait_list && (
                  <>
                    <br />
                    {c.wait_list} on wait list
                  </>
                )}
              </Typography.Text>
            </Card>
          </Col>
        ))}
      </Row>
      {data.length > 0 && (
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={data} margin={{ top: 16, left: -25, right: 0 }}>
            <CartesianGrid
              vertical={false}
              stroke={token.colorBorderSecondary}
            />
            <XAxis dataKey="day" fontSize={12} />
            <YAxis allowDecimals={false} fontSize={12} />
            <Tooltip
              formatter={(value, name, item) => {
                const row = item.payload as Record<string, number>;
                const key = String(item.dataKey);
                const wait = row[`${key}__wait`];
                return [
                  `${value} / ${row[`${key}__capacity`]}${wait ? ` (+${wait} waiting)` : ''}`,
                  name
                ];
              }}
            />
            <Legend iconType="circle" iconSize={8} />
            {summary.map((c) => (
              <Bar
                key={c.category_id}
                dataKey={keyOf(c.category_id)}
                name={c.name}
                fill={colorOf(c.category_id)}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </>
  );
};
