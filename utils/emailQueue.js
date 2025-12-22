import Queue from 'bull';
import sendEmail from './emailService.js';

// Create a queue
const emailQueue = new Queue('email', {
    redis: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379
    }
});

// Process the queue
emailQueue.process(async (job, done) => {
    try {
        await sendEmail(job.data);
        done();
    } catch (error) {
        done(error);
    }
});

export default emailQueue;
