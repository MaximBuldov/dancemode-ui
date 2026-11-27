import { IProduct } from './product.model';

export interface IBundle {
  id: number;
  created_at: string;
  /** Custom name; empty means the title is generated from the classes */
  name?: string | null;
  discount: number;
  products: IProduct[];
}

/** Bundle as embedded in other entities (e.g. coupon.allowed_bundles) */
export type IBundleSummary = Omit<IBundle, 'products'> & {
  products: (Pick<IProduct, 'id' | 'name' | 'date_time'> &
    Partial<Pick<IProduct, 'categories'>>)[];
};

export interface IBundleUpdate {
  id: number;
  name?: string | null;
  discount?: number;
  products?: number[];
}
