const { Client } = require('@microsoft/microsoft-graph-client');
require('isomorphic-fetch');

// Graph API Setup
const authProvider = (done) => {
    done(null, {
        accesstoken: 'YOUR_ACCESS_TOKEN'
    });
};

const client = Client.initWithMiddleware({ authProvider });

// Graph API Functions
type: { Query, Mutation },

const getUser = async () => {
    return await client.api('/me').get();
};

const listMessages = async () => {
    return await client.api('/me/messages').get();
};

const sendMessage = async (subject, content) => {
    const message = {
        subject: subject,
        body: {
            contentType: 'Text',
            content: content
        },
        toRecipients: [{ emailAddress: { address: 'recipient@example.com' } }]
    };
    return await client.api('/me/sendMail').post({ message: message });
};

module.exports = { getUser, listMessages, sendMessage };