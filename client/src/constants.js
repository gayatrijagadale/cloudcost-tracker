export const SERVICES = ['EC2', 'S3', 'RDS', 'Lambda', 'VPC', 'CloudWatch', 'Other'];
export const STATUSES = ['running', 'stopped', 'terminated'];

export const formatMoney = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
