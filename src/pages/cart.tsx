import {
  CreditCardOutlined,
  DeleteOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { App, Button, Card, Col, Flex, Row, Typography } from 'antd';
import { CartItem, Price, PromoCode, SuccessPage } from 'components';
import { useCreateOrder } from 'hooks';
import { observer } from 'mobx-react-lite';
import { IKeys, IPaymentMethod } from 'models';
import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import * as routes from 'routes/consts';
import { bundleService, couponService } from 'services';
import { cartStore } from 'stores';

export const Cart = observer(() => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const productIds = cartStore.cartProductIds;
  const bundles = useQuery({
    queryKey: [IKeys.BUNDELS, 'cart', productIds],
    queryFn: () => bundleService.getProductsWithPrice(productIds)
  });

  // Re-check applied coupons whenever the cart content changes: a coupon may
  // stop applying (e.g. a class of its bundle was removed) or change amount.
  useEffect(() => {
    const applied = cartStore.coupons;
    if (!applied.length) return;
    if (!productIds.length) {
      cartStore.setCoupons([]);
      return;
    }

    let cancelled = false;
    Promise.all(
      applied.map((c) =>
        couponService.validate(c.code, productIds).catch(() => null)
      )
    ).then((results) => {
      if (cancelled) return;
      const kept = results.flatMap((res, i) => {
        if (res?.valid) return [res.coupon];
        message.warning(
          `Coupon "${applied[i].code}" was removed: ${res?.message ?? 'it is no longer valid'}`
        );
        return [];
      });
      cartStore.setCoupons(kept);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productIds.join(',')]);

  useEffect(() => {
    if (bundles.isSuccess && bundles.data.length > 0) {
      cartStore.setBundleProducts(bundles.data);
    }
  }, [bundles.data, bundles.isSuccess]);

  const result = useMemo(
    () =>
      bundles.data?.reduce(
        (acc, bundle) => {
          const res = bundle.products?.reduce(
            (acc, product) => {
              acc.total += product?.sale_price || product.price;
              acc.subtotal += product.price;
              return acc;
            },
            { subtotal: 0, total: 0 }
          );

          acc.subtotal += res.subtotal;
          acc.total += res.total;

          return acc;
        },
        { subtotal: 0, total: 0 }
      ),
    [bundles.data]
  );
  const totalMinusCoupons = (result?.total || 0) - cartStore.couponsTotal;
  const isTotalZero = totalMinusCoupons === 0;
  const order = useCreateOrder({
    onSuccess: () => cartStore.clear(),
    payment_method: isTotalZero ? IPaymentMethod.COUPON : IPaymentMethod.CASH
  });

  return (
    <>
      {order.isSuccess ? (
        <SuccessPage order={order.data} />
      ) : (
        <Flex orientation="vertical" gap="middle">
          <Flex align="center" justify="space-between">
            <b style={{ fontSize: 16 }}>🛒 Cart</b>
            <Button
              onClick={() => {
                cartStore.clear();
              }}
              danger
              type="text"
              icon={<DeleteOutlined />}
            >
              Clear cart
            </Button>
          </Flex>
          {bundles.data?.map((bundle, i) => {
            const { total, subtotal } = bundle.products.reduce(
              (acc, el) => {
                acc.subtotal += el.price;
                acc.total += el.sale_price || 0;
                return acc;
              },
              {
                total: 0,
                subtotal: 0
              }
            );
            return (
              <Card
                key={bundle.id}
                type="inner"
                title={bundle.id === -1 ? 'Classes' : `Package #${i + 1}`}
                size="small"
                extra={<Price total={total} subtotal={subtotal} />}
              >
                {bundle.products.map((el) => (
                  <CartItem item={el} key={el.id} />
                ))}
              </Card>
            );
          })}
          <div>
            <PromoCode cartTotal={result?.total} />
            <Row align="top" justify="space-between">
              <Col>
                <Typography.Text strong>
                  Total count:{' '}
                  <span style={{ color: '#1677ff' }}>{cartStore.count}</span>
                </Typography.Text>
              </Col>
              <Col span={8} style={{ textAlign: 'right' }}>
                {result && (
                  <Row>
                    {renderTotalLine('Subtotal', result.subtotal)}
                    {result.subtotal !== result.total &&
                      renderTotalLine(
                        'Discount',
                        result.subtotal - result.total,
                        true
                      )}
                    {cartStore.isCoupons &&
                      renderTotalLine('Coupons', cartStore.couponsTotal, true)}
                    {renderTotalLine(
                      'Total',
                      result.total - cartStore.couponsTotal
                    )}
                  </Row>
                )}
              </Col>
            </Row>
          </div>
          <Flex gap="small">
            <Button
              type="primary"
              size="large"
              block
              icon={<CreditCardOutlined />}
              disabled={
                !cartStore.count || order.isPending || totalMinusCoupons <= 0
              }
              onClick={() => {
                const total = result?.total
                  ? result.total - cartStore.couponsTotal
                  : 0;
                cartStore.setTotal(total);
                navigate(routes.CHECKOUT);
              }}
            >
              Pay Card
            </Button>
            <Button
              type="default"
              size="large"
              block
              icon={<DollarOutlined />}
              disabled={!cartStore.count || totalMinusCoupons < 0}
              onClick={() => order.mutate()}
              loading={order.isPending}
            >
              {isTotalZero ? 'Book class' : 'Pay Cash'}
            </Button>
          </Flex>
        </Flex>
      )}
    </>
  );

  function renderTotalLine(
    title: string,
    amount: number,
    minus: boolean = false
  ) {
    return (
      <>
        <Col span={12}>{title}:</Col>
        <Col span={12}>
          <Typography.Link strong>
            {minus && '-'}${amount}
          </Typography.Link>
        </Col>
      </>
    );
  }
});
