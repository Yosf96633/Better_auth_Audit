import { Provider } from '@nestjs/common';
import { drizzle, NeonDatabase } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';

export const DRIZZLE_DB = 'DRIZZLE_DB';

export const drizzleProvider: Provider = {
  provide: DRIZZLE_DB,
  useFactory: ():NeonDatabase => {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    return drizzle(pool);
  },
};
