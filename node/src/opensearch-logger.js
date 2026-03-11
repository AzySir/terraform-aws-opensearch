import { Client } from '@opensearch-project/opensearch';
import { defaultProvider } from '@aws-sdk/credential-provider-node';
import { AwsSigv4Signer } from '@opensearch-project/opensearch/aws';

// Environment validation
if (!process.env.OPENSEARCH_DOMAIN) {
  throw new Error('OPENSEARCH_DOMAIN environment variable is required');
}

// Validate URL format
try {
  new URL(process.env.OPENSEARCH_DOMAIN);
} catch (error) {
  throw new Error('OPENSEARCH_DOMAIN must be a valid URL');
}

let client = new Client({
  ...AwsSigv4Signer({
    region: 'eu-west-2',
    service: 'es',
    getCredentials: () => defaultProvider()(),
  }),
  node: process.env.OPENSEARCH_DOMAIN,
});

let indexName = 'api-logs';
console.log(`OpenSearch Logger initialized with domain: ${process.env.OPENSEARCH_DOMAIN}`);

export async function log(level, message, metadata = {}) {
  let logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    service: 'demo-api',
    version: '1.0.0',
    ...metadata
  };

  try {
    await client.index({
      index: indexName,
      body: logEntry
    });
    console.log(`Logged to OpenSearch: ${level} - ${message}`);
  } catch (error) {
    console.error('Failed to log to OpenSearch:', error.message);
  }
}

export async function info(message, metadata) {
  return log('info', message, metadata);
}

export async function error(message, metadata) {
  return log('error', message, metadata);
}

export async function warn(message, metadata) {
  return log('warn', message, metadata);
}

export async function debug(message, metadata) {
  return log('debug', message, metadata);
}

export async function testConnection() {
  try {
    let response = await client.ping();
    console.log('OpenSearch connection successful:', response);
    return true;
  } catch (error) {
    console.error('OpenSearch connection failed:', error.message);
    return false;
  }
}