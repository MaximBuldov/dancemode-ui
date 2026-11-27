import dayjs from 'dayjs';
import { IBundleSummary } from 'models';

type TitleSource = Pick<IBundleSummary, 'name' | 'products'>;

const MAX_NAMES = 2;

const joinNames = (names: string[]) =>
  names.length > MAX_NAMES
    ? `${names.slice(0, MAX_NAMES).join(' + ')} +${names.length - MAX_NAMES}`
    : names.join(' + ');

const monthRange = (dates: dayjs.Dayjs[]) => {
  const first = dates[0];
  const last = dates[dates.length - 1];
  if (first.isSame(last, 'month')) return first.format('MMM YYYY');
  if (first.isSame(last, 'year'))
    return `${first.format('MMM')}–${last.format('MMM YYYY')}`;
  return `${first.format('MMM YYYY')}–${last.format('MMM YYYY')}`;
};

/** Generated title, e.g. "Heels + Stretching · Dec 2026 · 8 classes" */
export const autoBundleTitle = ({
  products
}: Pick<IBundleSummary, 'products'>) => {
  if (!products?.length) return 'Empty bundle';

  const categories = [
    ...new Set(products.flatMap((p) => p.categories?.map((c) => c.name) ?? []))
  ].sort();
  const names = categories.length
    ? categories
    : [...new Set(products.map((p) => p.name))].sort();

  const dates = products
    .map((p) => dayjs(p.date_time))
    .sort((a, b) => a.valueOf() - b.valueOf());
  const count = `${products.length} ${products.length === 1 ? 'class' : 'classes'}`;

  return [joinNames(names), monthRange(dates), count].join(' · ');
};

export const bundleTitle = (bundle: TitleSource) =>
  bundle.name?.trim() || autoBundleTitle(bundle);

/** A bundle is active while it still has at least one upcoming class */
export const isBundleActive = (bundle: Pick<IBundleSummary, 'products'>) =>
  bundle.products?.some((p) => dayjs(p.date_time).isAfter(dayjs())) ?? false;
