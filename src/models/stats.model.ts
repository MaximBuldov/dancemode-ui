export interface IStatsStudent {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  instagram: string;
  billing_phone: string;
}

export interface IStatsRevenue {
  month: string; // YYYY-MM
  stripe: number;
  cash: number;
  total: number;
  orders: number;
}

export interface IStatsActiveStudents {
  month: string;
  total: number;
  new: number;
  returning: number;
}

export interface IStatsAtRisk extends IStatsStudent {
  visits: number;
  last_visit: string;
  days_since: number;
}

export interface IStatsCoupon {
  id: number;
  code: string;
  discount_type: string;
  uses: number;
  discount: number;
  revenue: number;
}

export interface IStatsTopStudent extends IStatsStudent {
  visits: number;
  spent: number;
}

export interface IStatsClassSummary {
  category_id: number; // 0 for classes without a category
  name: string; // category name
  sessions: number;
  avg_booked: number;
  avg_capacity: number;
  fill_rate: number; // 0..1
  sold_out: number;
  wait_list: number;
}

export interface IStatsClassSession {
  id: number;
  category_id: number;
  name: string; // category name
  date_time: string;
  booked: number;
  capacity: number;
  wait_list: number;
}

export interface IStats {
  months: string[];
  revenue: IStatsRevenue[];
  activeStudents: IStatsActiveStudents[];
  atRisk: IStatsAtRisk[];
  coupons: IStatsCoupon[];
  topStudents: IStatsTopStudent[];
  classes: {
    summary: IStatsClassSummary[];
    sessions: IStatsClassSession[];
  };
}
