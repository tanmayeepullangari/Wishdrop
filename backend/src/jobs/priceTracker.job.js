import cron from 'node-cron';
import { runPriceCheck } from '../services/priceTracker.service.js';
import dotenv from 'dotenv';
dotenv.config();

export function startPriceTrackerJob() {
  const hours = parseInt(process.env.PRICE_CHECK_INTERVAL_HOURS || '6');
  const cronExpr = `0 */${hours} * * *`;
  
  console.log(`Price tracker scheduled: every ${hours} hours`);
  
  cron.schedule(cronExpr, async () => {
    console.log('Running price check...');
    try { 
      await runPriceCheck(); 
      console.log('Price check complete'); 
    } catch(e) { 
      console.error('Price check failed:', e); 
    }
  });
  
  // Run once at startup after 5 seconds to ensure everything is loaded
  setTimeout(async () => {
    console.log('Running initial price check...');
    try { 
      await runPriceCheck(); 
      console.log('Initial price check complete');
    } catch(e) { 
      console.error('Initial price check failed:', e); 
    }
  }, 5000);
}
