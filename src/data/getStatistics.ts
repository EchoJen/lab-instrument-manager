import { dashboardStats } from './statistics';

export default function () {
  return {
    code: 0,
    message: 'success',
    data: dashboardStats
  };
}
