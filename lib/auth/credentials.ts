export function isValidCredentials(username: string, password: string): boolean {
  const configuredUser = process.env.BASIC_AUTH_USERNAME || 'admin';
  const configuredPassword = process.env.BASIC_AUTH_PASSWORD || 'changeme';

  return username === configuredUser && password === configuredPassword;
}
