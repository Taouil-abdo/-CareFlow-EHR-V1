import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
    // Create a transporter
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
            user: process.env.EMAIL_USERNAME,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    // Define the email options
    const mailOptions = {
        from: 'CareFlow EHR <noreply@careflow.com>',
        to: options.email,
        subject: options.subject,
        text: options.message,
        // html: options.html // Optional: if you want to send HTML emails
    };

    // Actually send the email
    await transporter.sendMail(mailOptions);
};

export default sendEmail;
