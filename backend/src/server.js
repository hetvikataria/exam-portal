import app from './app.js';
import { startWeeklyJob } from './jobs/weeklyReport.js';
app.listen(process.env.PORT || 5000, () => console.log('API on :' + (process.env.PORT || 5000)));
startWeeklyJob();
