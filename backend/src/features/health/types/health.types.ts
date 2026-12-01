export interface HealthCheckResult {
  status: 'ok' | 'degraded';
  timestamp: string;
  services: {
    api: 'ok';
    database: 'ok' | 'unavailable';
  };
}
