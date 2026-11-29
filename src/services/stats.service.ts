import { IStats } from 'models';

import { $api } from '../http';

class StatsService {
  async get(months: number) {
    const res = await $api.get<IStats>('/stats', { params: { months } });
    return res.data;
  }
}

export const statsService = new StatsService();
