import { ApolloClient, HttpLink, InMemoryCache} from '@apollo/client';
import awsconfig from './aws-exports';
import { createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
// Create HTTP link
const httpLink = createHttpLink({
  uri: awsconfig.aws_appsync_graphqlEndpoint,
});

// Create auth middleware
const authLink = setContext((_, { headers }) => {
  return {
    headers: {
      ...headers,
      'x-api-key': awsconfig.aws_appsync_apiKey,
    }
  };
});

// Create Apollo Client
const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export default client;