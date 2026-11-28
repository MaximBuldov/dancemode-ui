import { useQuery } from '@tanstack/react-query';
import {
  Button,
  Checkbox,
  Form,
  FormInstance,
  Input,
  InputNumber,
  Select,
  Spin
} from 'antd';
import dayjs from 'dayjs';
import { useCategory } from 'hooks';
import { useBundle } from 'hooks/useBundle';
import { ICoupon, IDiscountType, IKeys } from 'models';
import { userService } from 'services';
import { bundleTitle, generatePromoCode, isBundleActive } from 'utils';

const { Item } = Form;

const style = { width: '100%' };

interface CouponFormProps {
  initialValues?: ICoupon;
  onFinish: (data: ICoupon) => void;
  isLoading: boolean;
  form: FormInstance<ICoupon>;
}

export const CouponForm = ({
  initialValues,
  onFinish,
  isLoading,
  form
}: CouponFormProps) => {
  const usersApi = useQuery({
    queryFn: () => userService.getCustomers({ all: true }),
    queryKey: [IKeys.CUSTOMERS]
  });
  const cats = useCategory();
  const bundles = useBundle();
  const allowedUsers = Form.useWatch('allowed_users', form);

  return (
    <Form<ICoupon>
      form={form}
      onFinish={({ date_expires, ...rest }) => {
        onFinish({
          ...rest,
          date_expires: dayjs(date_expires).toDate()
        });
      }}
      initialValues={
        initialValues
          ? {
              ...initialValues,
              date_expires: dayjs(initialValues?.date_expires).format(
                'YYYY-MM-DD'
              ),
              allowed_users: initialValues?.allowed_users?.map((el) => el.id),
              used_by: initialValues?.used_by?.map((el) => el.id),
              allowed_cat: initialValues?.allowed_cat?.map((el) => el.id),
              allowed_bundles: initialValues?.allowed_bundles?.map(
                (el) => el.id
              )
            }
          : {
              amount: 0
            }
      }
      layout="inline"
    >
      {initialValues && (
        <Item<ICoupon> name="id" hidden>
          <Input />
        </Item>
      )}
      <Item<ICoupon>
        name="code"
        label="Code"
        rules={[{ required: true, message: 'Please input code!' }]}
      >
        <Input />
      </Item>
      <Button
        type="primary"
        ghost
        onClick={() => form.setFieldValue('code', generatePromoCode())}
      >
        Generate
      </Button>
      <Item<ICoupon>
        name="discount_type"
        label="Discount type"
        rules={[{ required: true, message: 'Please input amount!' }]}
        style={style}
      >
        <Select<IDiscountType>
          options={[
            {
              value: IDiscountType.FIXED_CART,
              label: 'Sum'
            },
            {
              value: IDiscountType.CREDIT,
              label: 'Class credit'
            }
          ]}
        />
      </Item>
      <Item<ICoupon>
        name="amount"
        label="Amount"
        rules={[{ required: true, message: 'Please input amount!' }]}
      >
        <InputNumber prefix="$" controls={false} />
      </Item>
      <Item<ICoupon> name="allowed_users" label="Allowed users" style={style}>
        {usersApi.isPending ? (
          <Spin spinning />
        ) : (
          <select
            multiple
            onChange={(e) => {
              const users = Array.from(e.target.options)
                .filter((el) => el.selected)
                .map((el) => +el.value);
              form.setFieldValue('allowed_users', users);
            }}
          >
            {usersApi.data?.data.map((el) => (
              <option key={el.id} value={el.id}>
                {el.first_name} {el.last_name}
              </option>
            ))}
          </select>
        )}
      </Item>
      {!allowedUsers?.length && (
        <Item<ICoupon>
          name="notify_all"
          valuePropName="checked"
          style={style}
          extra="Public coupon: email the code to every student when saving"
        >
          <Checkbox>Notify all students</Checkbox>
        </Item>
      )}
      {initialValues && (
        <Item<ICoupon> name="used_by" label="Used by" style={style}>
          {usersApi.isPending ? (
            <Spin spinning />
          ) : (
            <select
              multiple
              onChange={(e) => {
                const users = Array.from(e.target.options)
                  .filter((el) => el.selected)
                  .map((el) => +el.value);
                form.setFieldValue('used_by', users);
              }}
            >
              {usersApi.data?.data.map((el) => (
                <option key={el.id} value={el.id}>
                  {el.first_name} {el.last_name}
                </option>
              ))}
            </select>
          )}
        </Item>
      )}
      <Item<ICoupon>
        name="date_expires"
        label="Expiry date"
        rules={[{ required: true, message: 'Please input expiry date!' }]}
        style={style}
      >
        <Input type="date" min={dayjs().format('YYYY-MM-DD')} />
      </Item>
      <Item<ICoupon>
        name="allowed_cat"
        style={style}
        label="Allowed categories"
      >
        <Select
          loading={cats.get.isLoading}
          options={cats.get.data?.map((el) => ({
            value: el.id,
            label: el.name
          }))}
          mode="multiple"
        />
      </Item>
      <Item<ICoupon>
        name="allowed_bundles"
        style={style}
        label="Allowed bundles"
        tooltip="The coupon applies only when all classes of a selected bundle are in the cart"
      >
        <Select
          loading={bundles.get.isLoading}
          options={bundles.get.data
            // Only upcoming bundles, plus the ones this coupon already has
            ?.filter(
              (el) =>
                isBundleActive(el) ||
                initialValues?.allowed_bundles?.some((b) => b.id === el.id)
            )
            .map((el) => ({
              value: el.id,
              label: `${bundleTitle(el)}${isBundleActive(el) ? '' : ' (past)'}`
            }))}
          mode="multiple"
          optionFilterProp="label"
        />
      </Item>
      <Item name="description" label="Note" style={style}>
        <Input />
      </Item>
      <Button type="primary" htmlType="submit" block loading={isLoading}>
        {initialValues ? 'Update' : 'Create'}
      </Button>
    </Form>
  );
};
