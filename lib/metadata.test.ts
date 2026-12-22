import { describe, expect, it } from 'vitest';
import { APP_STORE_URL } from '@/lib/appStore';
import {
  HOME_DESCRIPTION,
  HOME_DESCRIPTION_AR,
  HOME_DESCRIPTION_FR,
  homeStructuredData,
} from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';

describe('homepage metadata', () => {
  it('keeps the French description under 160 characters', () => {
    expect(HOME_DESCRIPTION_FR.length).toBeLessThan(160);
  });

  it('no longer mentions the beta', () => {
    for (const description of [HOME_DESCRIPTION, HOME_DESCRIPTION_FR, HOME_DESCRIPTION_AR]) {
      expect(description).not.toMatch(/beta|bêta|التجريبية/i);
    }
  });

  it('links the app to the App Store and the company to LinkedIn', () => {
    const graph = homeStructuredData('en')['@graph'] as Array<Record<string, unknown>>;
    const app = graph.find((node) => node['@type'] === 'MobileApplication');
    const organization = graph.find((node) => node['@type'] === 'Organization');
    expect(app).toMatchObject({ installUrl: APP_STORE_URL, downloadUrl: APP_STORE_URL });
    expect(organization?.sameAs).toContain(LINKEDIN_URL);
  });
});
