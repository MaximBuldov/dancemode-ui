import { Descriptions, DescriptionsProps, Space, Tag } from 'antd';
import dayjs from 'dayjs';
import { ICoupon } from 'models';
import { bundleTitle } from 'utils';

interface CouponDescriptionProps {
  el: ICoupon;
}

export const CouponDescription = ({ el }: CouponDescriptionProps) => {
  const items: DescriptionsProps['items'] = [
    {
      key: 'cats',
      label: 'Allowed categories',
      children: (
        <Space>
          {el.allowed_cat?.map((el) => (
            <Tag color="blue" key={el.id}>
              {el.name}
            </Tag>
          ))}
        </Space>
      )
    },
    ...(el.allowed_bundles?.length
      ? [
          {
            key: 'bundles',
            label: 'Allowed bundles',
            children: (
              <Space wrap>
                {el.allowed_bundles.map((b) => (
                  <Tag color="purple" key={b.id}>
                    {bundleTitle(b)}
                  </Tag>
                ))}
              </Space>
            )
          }
        ]
      : []),
    {
      key: 'users',
      label: 'Allowed Users',
      children: (
        <Space>
          {el.allowed_users.length > 0 ? (
            el.allowed_users?.map((el) => (
              <Tag color="geekblue">{`${el.first_name} ${el.last_name}`}</Tag>
            ))
          ) : (
            <Tag color="geekblue" variant="solid">
              Public
            </Tag>
          )}
        </Space>
      )
    },
    {
      key: 'expired',
      label: 'Expiry date',
      children: dayjs(el.date_expires).format('MM/DD/YYYY')
    },
    {
      key: 'desc',
      label: 'Description',
      children: el.description
    }
  ];
  return <Descriptions size="small" items={items} />;
};
