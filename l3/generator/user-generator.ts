import { Faker, de, en, es, faker, fr, it, ja, pl, pt_BR, zh_CN } from '@faker-js/faker';
import type { SignupRequest } from '../types/auth';

export type SupportedCountry =
  | 'brazil'
  | 'china'
  | 'france'
  | 'germany'
  | 'italy'
  | 'japan'
  | 'poland'
  | 'spain'
  | 'united-states';

interface CountryProfile {
  faker: Faker;
  emailDomain: string;
}

const countryProfiles: Record<SupportedCountry, CountryProfile> = {
  brazil: { faker: new Faker({ locale: [pt_BR, en] }), emailDomain: 'example.com.br' },
  china: { faker: new Faker({ locale: [zh_CN, en] }), emailDomain: 'example.cn' },
  france: { faker: new Faker({ locale: [fr, en] }), emailDomain: 'example.fr' },
  germany: { faker: new Faker({ locale: [de, en] }), emailDomain: 'example.de' },
  italy: { faker: new Faker({ locale: [it, en] }), emailDomain: 'example.it' },
  japan: { faker: new Faker({ locale: [ja, en] }), emailDomain: 'example.jp' },
  poland: { faker: new Faker({ locale: [pl, en] }), emailDomain: 'example.pl' },
  spain: { faker: new Faker({ locale: [es, en] }), emailDomain: 'example.es' },
  'united-states': { faker: new Faker({ locale: [en] }), emailDomain: 'example.com' },
};

const supportedCountries = Object.keys(countryProfiles) as SupportedCountry[];

export interface SignupUserOptions {
  country?: SupportedCountry;
  username?: string;
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
}

export class UserGenerator {
  static generateUser(options: SignupUserOptions = {}): SignupRequest {
    const country = options.country ?? faker.helpers.arrayElement(supportedCountries);
    const profile = countryProfiles[country];
    const uniqueId = profile.faker.string.alphanumeric({ length: 12, casing: 'lower' });
    const username = options.username ?? `user${uniqueId}`;

    return {
      username,
      email: options.email ?? `${username}@${profile.emailDomain}`,
      password: options.password ?? `${profile.faker.internet.password({ length: 14, memorable: false })}A1`,
      firstName: options.firstName ?? this.nameWithMinimumLength(profile.faker.person.firstName(), profile.faker),
      lastName: options.lastName ?? this.nameWithMinimumLength(profile.faker.person.lastName(), profile.faker),
    };
  }

  private static nameWithMinimumLength(name: string, profileFaker: Faker): string {
    const trimmedName = name.trim();

    return trimmedName.length >= 4
      ? trimmedName
      : `${trimmedName}${profileFaker.string.alpha({ length: 4 - trimmedName.length, casing: 'lower' })}`;
  }
}
