export interface CollectorResult {
  source: string;
  status: 'ok' | 'partial' | 'error' | 'not_configured';
  recordsUpserted: number;
  errorCode?: string;
  errorMessage?: string;
  meta?: Record<string, unknown>;
}

export interface CollectorAdapter {
  readonly source: string;
  collect(): Promise<CollectorResult>;
}

