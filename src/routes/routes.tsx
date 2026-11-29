import { Skeleton } from 'antd';
import {
  AllCoupons,
  Bundles,
  Calendar,
  Cart,
  Checkout,
  Classes,
  Coupons,
  ForgotPassword,
  Login,
  Orders,
  Payments,
  Profile,
  Registration,
  ResetPassword,
  SettingsPage,
  Students
} from 'pages';
import { lazy, Suspense } from 'react';

import {
  BUNDLES,
  CALENDAR,
  CART,
  CHECKOUT,
  CLASSES,
  COUPONS,
  FORGOT_PASSWORD,
  LOGIN,
  MY_COUPONS,
  ORDERS,
  PAYMENTS,
  PROFILE,
  RESET_PASSWORD,
  SETTINGS,
  SIGN_UP,
  STATS,
  STUDENTS
} from './consts';

// Charts are heavy and admin-only, so they load on first visit to the page
const Stats = lazy(() =>
  import('pages/stats').then((module) => ({ default: module.Stats }))
);

interface IRoute {
  path: string;
  element: React.ReactNode;
}

export const adminRoutes: IRoute[] = [
  {
    path: ORDERS,
    element: <Orders />
  },
  {
    path: PROFILE,
    element: <Profile />
  },
  {
    path: STUDENTS,
    element: <Students />
  },
  {
    path: CALENDAR,
    element: <Calendar />
  },
  {
    path: COUPONS,
    element: <AllCoupons />
  },
  {
    path: SETTINGS,
    element: <SettingsPage />
  },
  {
    path: BUNDLES,
    element: <Bundles />
  },
  {
    path: STATS,
    element: (
      <Suspense fallback={<Skeleton active />}>
        <Stats />
      </Suspense>
    )
  }
];

export const userRoutes: IRoute[] = [
  {
    path: PROFILE,
    element: <Profile />
  },
  {
    path: CLASSES,
    element: <Classes />
  },
  {
    path: PAYMENTS,
    element: <Payments />
  },
  {
    path: CART,
    element: <Cart />
  },
  {
    path: MY_COUPONS,
    element: <Coupons />
  },
  {
    path: CHECKOUT,
    element: <Checkout />
  }
];

export const publicRoutes: IRoute[] = [
  {
    path: LOGIN,
    element: <Login />
  },
  {
    path: SIGN_UP,
    element: <Registration />
  },
  {
    path: FORGOT_PASSWORD,
    element: <ForgotPassword />
  },
  {
    path: RESET_PASSWORD,
    element: <ResetPassword />
  }
];
