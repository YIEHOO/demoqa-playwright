/** User typologies used by AuthFacade. Credentials come from .env — never hard-code them. */
export type UserType = 'valid' | 'invalid' | 'emptyCredentials';

export interface User {
  username: string;
  password: string;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env variable ${name} — copy .env.example to .env`);
  return value;
}

const USER_TYPES: readonly UserType[] = ['valid', 'invalid', 'emptyCredentials'];

export function toUserType(value: string): UserType {
  const match = USER_TYPES.find((type) => type === value);
  if (!match) throw new Error(`Unknown user type "${value}"`);
  return match;
}

export function getUser(type: UserType): User {
  switch (type) {
    case 'valid':
      return { username: required('DEMOQA_USERNAME'), password: required('DEMOQA_PASSWORD') };
    case 'invalid':
      return { username: `unknown_${Date.now()}`, password: 'Wrong#Pass123' };
    case 'emptyCredentials':
      return { username: '', password: '' };
  }
}
