const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * Sends a welcome email to the user with the given email address and name.
 * The email is sent from 'g.amithvignesh@gmail.com' with the subject 'Thanks for joining in'
 * and the text 'Welcome to the app, <name>, Let us know how you get along with the app'
 * @param {string} email - The email address of the user to send the email to.
 * @param {string} name - The name of the user to send the email to.
 */
const sendWelcomeEmail = (email, name) => {
  sgMail.send({
    to: email,
    from: "g.amithvignesh@gmail.com",
    subject: "Thanks for joining in",
    text: `Welcome to the app, ${name}, Let us know how you get along with the app`,
  });
};

/**
 * Sends a goodbye email to the user with the given email address and name.
 * The email is sent from 'g.amithvignesh@gmail.com' with the subject 'Good Bye, Waiting for your suggestion'
 * and the text 'Good bye, <name>, Is there anything we need to do to make you stayed in the app?'
 * @param {string} email - The email address of the user to send the email to.
 * @param {string} name - The name of the user to send the email to.
 */
const sendGoodByeEmail = (email, name) => {
  console.log("Inside good bye email");
  sgMail
    .send({
      to: email,
      from: "g.amithvignesh@gmail.com",
      subject: "Good Bye, Waiting for your suggestion",
      text: `Good bye, ${name}, Is there anything we need to do to make you stayed in the app?`,
    })
    .catch((e) => {
      console.log("Issue in sending Good bye email", e.message);
    });
};

module.exports = {
  sendWelcomeEmail,
  sendGoodByeEmail,
};
