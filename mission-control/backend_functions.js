const { createHttpLink } = require('@apollo/client');
const { gql } = require('apollo-boost');
const fetch = require('node-fetch');

// Apollo Client Setup
const link = createHttpLink({
    uri: 'https://<YOUR_CONVEX_API_ENDPOINT>', // Update with your Convex API endpoint
    fetch
});

const client = new ApolloClient({
    link,
    cache: new InMemoryCache()
});

// Queries and Mutations
y
type: { Query, Mutation },

const CREATE_MISSION = gql`
    mutation CreateMission($name: String!, $type: String!) {
        createMission(name: $name, type: $type) {
            id
            name
            type
            status
            created_at
        }
    }
`;

const UPDATE_MISSION = gql`
    mutation UpdateMission($id: ID!, $status: String!) {
        updateMission(id: $id, status: $status) {
            id
            status
        }
    }
`;

const CREATE_LEAD = gql`
    mutation CreateLead($company: String!, $contact: String, $email: String, $phone: String, $mission_id: ID!) {
        createLead(company: $company, contact: $contact, email: $email, phone: $phone, mission_id: $mission_id) {
            id
            company
            email
            status
            created_at
        }
    }
`;

const CREATE_TASK = gql`
    mutation CreateTask($mission_id: ID!, $lead_id: ID!, $assigned_to: String!, $type: String!) {
        createTask(mission_id: $mission_id, lead_id: $lead_id, assigned_to: $assigned_to, type: $type) {
            id
            mission_id
            assigned_to
            type
        }
    }
`;

const SEND_MESSAGE = gql`
    mutation SendMessage($mission_id: ID!, $lead_id: ID!, $content: String!) {
        sendMessage(mission_id: $mission_id, lead_id: $lead_id, content: $content) {
            id
            content
            created_at
        }
    }
`;

module.exports = {
    CREATE_MISSION,
    UPDATE_MISSION,
    CREATE_LEAD,
    CREATE_TASK,
    SEND_MESSAGE
};
