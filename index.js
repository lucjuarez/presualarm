require('dotenv').config();
const axios = require('axios');
const nodemailer = require('nodemailer');
const cron = require('node-cron');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function checkBudget() {
    try {
        const url = `https://graph.facebook.com/v19.0/${process.env.AD_ACCOUNT_ID}/insights?fields=spend&access_token=${process.env.META_TOKEN}`;
        const response = await axios.get(url);
        const gastoActual = parseFloat(response.data.data[0].spend);
        const limite = parseFloat(process.env.LIMIT_BUDGET);

        console.log(`Gasto actual: ${gastoActual}`);

        if (gastoActual >= (limite * 0.9)) {
            await transporter.sendMail({
                from: '"Presu Alarm" <alertas@presualarm.com>',
                to: process.env.EMAIL_TO,
                subject: "⚠️ Alerta de Presupuesto",
                text: `Tu cuenta ha gastado ${gastoActual}. Estás cerca del límite de ${limite}.`
            });
            console.log("Alerta enviada por email.");
        }
    } catch (error) {
        console.error("Error en monitoreo:", error.message);
    }
}

// Ejecutar cada 6 horas
cron.schedule('0 */6 * * *', () => {
    checkBudget();
});

console.log("Presu Alarm activo...");