import { useQueryClient } from '@tanstack/react-query';
import { App, Button, Drawer, Form, Input, InputNumber, Select } from 'antd';
import dayjs from 'dayjs';
import { useProducts } from 'hooks';
import { useBundle } from 'hooks/useBundle';
import { CLASS_TIME_FORMAT, IBundle, IKeys, IProduct } from 'models';
import { useMemo } from 'react';
import { autoBundleTitle } from 'utils';

const { useForm, useWatch, Item } = Form;

interface BundleFormValues {
  name?: string;
  products: number[];
  discount: number;
}

interface BundleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  /** Bundle to edit; omit to create a new one */
  bundle?: IBundle;
  /** Month whose classes are offered; defaults to the bundle's first class */
  month?: dayjs.Dayjs;
}

export const BundleDrawer = ({
  isOpen,
  onClose,
  bundle,
  month
}: BundleDrawerProps) => {
  const [form] = useForm<BundleFormValues>();
  const { message } = App.useApp();
  const client = useQueryClient();
  const { create, update } = useBundle();

  const productsMonth =
    month ??
    (bundle?.products[0] ? dayjs(bundle.products[0].date_time) : dayjs());
  const { products } = useProducts(productsMonth);

  // Classes of this month plus the ones already in the bundle
  const available = useMemo(() => {
    const byId = new Map<number, IProduct>();
    products.data?.forEach((p) => byId.set(p.id, p));
    bundle?.products.forEach((p) => {
      if (!byId.has(p.id)) byId.set(p.id, p);
    });
    return [...byId.values()].sort(
      (a, b) => dayjs(a.date_time).valueOf() - dayjs(b.date_time).valueOf()
    );
  }, [products.data, bundle]);

  const selectedIds = useWatch('products', form) ?? [];
  const preview = autoBundleTitle({
    products: available.filter((p) => selectedIds.includes(p.id))
  });

  const onSuccess = () => {
    message.success(bundle ? 'Bundle updated' : 'Bundle created');
    // Classes' bundleId changed
    client.invalidateQueries({ queryKey: [IKeys.PRODUCTS] });
    form.resetFields();
    onClose();
  };

  const isPending = create.isPending || update.isPending;

  return (
    <Drawer
      title={
        <span style={{ fontSize: 20 }}>
          {bundle ? 'Edit bundle' : 'Create bundle'}
        </span>
      }
      open={isOpen}
      footer={null}
      onClose={onClose}
      destroyOnHidden
    >
      <Form<BundleFormValues>
        form={form}
        key={bundle?.id ?? 'new'}
        initialValues={{
          name: bundle?.name ?? undefined,
          products: bundle?.products.map((p) => p.id) ?? [],
          discount: bundle?.discount
        }}
        layout="vertical"
        onFinish={({ name, products, discount }) => {
          const data = { name: name?.trim() || null, products, discount };
          if (bundle) update.mutate({ id: bundle.id, ...data }, { onSuccess });
          else create.mutate(data, { onSuccess });
        }}
      >
        <Item
          label="Classes"
          name="products"
          rules={[{ required: true, message: 'Please select classes!' }]}
        >
          <Select
            mode="multiple"
            loading={products.isPending}
            optionFilterProp="label"
            allowClear
            showSearch
            options={available.map((el) => {
              const otherBundle =
                el.bundleId && el.bundleId !== bundle?.id ? el.bundleId : null;
              return {
                value: el.id,
                disabled: !!otherBundle || el.is_canceled,
                label:
                  `${el.name} - ${dayjs(el.date_time).format(`M/D ${CLASS_TIME_FORMAT}`)}` +
                  (otherBundle ? ` (in bundle #${otherBundle})` : '') +
                  (el.is_canceled ? ' (canceled)' : '')
              };
            })}
          />
        </Item>
        <Item
          label="Discount"
          name="discount"
          rules={[{ required: true, message: 'Please input discount!' }]}
        >
          <InputNumber
            prefix="$"
            min={0}
            placeholder="15"
            controls={false}
            style={{ width: '100%' }}
          />
        </Item>
        <Item
          label="Name"
          name="name"
          extra="Optional. Leave empty to use the generated name."
        >
          <Input placeholder={preview} allowClear maxLength={100} />
        </Item>
        <Item>
          <Button block htmlType="submit" type="primary" loading={isPending}>
            {bundle ? 'Save' : 'Create'}
          </Button>
        </Item>
      </Form>
    </Drawer>
  );
};
