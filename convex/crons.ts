import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();
crons.daily("remove old run counts", { hourUTC: 0, minuteUTC: 10 }, internal.limits.tidy);
export default crons;
