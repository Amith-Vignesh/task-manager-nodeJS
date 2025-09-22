const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);
// sgMail.send({
//     to: "g.amithvignesh@gmail.com",
//     from: "g.amithvignesh@gmail.com",
//     subject: "Test Email",
//     text: "Testing Email body",
// })

const sendWelcomeEmail = (email, name) => {
    sgMail.send({
        to: email,
        from: 'g.amithvignesh@gmail.com',
        subject: 'Thanks for joining in',
        text: `Welcome to the app, ${name}, Let us know how you get along with the app`
    })
}

const sendGoodByeEmail = (email, name) => {
    console.log('Inside good bye email');
    sgMail.send({
        to:email,
        from: 'g.amithvignesh@gmail.com',
        subject: 'Good Bye, Waiting for your suggestion',
        text: `Good bye, ${name}, Is there anything we need to do to make you stayed in the app?`
    }).catch((e) => {
        console.log('Issue in sending Good bye email', e.message);
    });

}

module.exports = {
    sendWelcomeEmail, sendGoodByeEmail
}