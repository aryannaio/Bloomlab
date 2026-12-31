import { expect, it } from 'vitest';
import { content } from './bundle';

it('shows the new name in lesson text, including the start of a paragraph', () => {
  const unit = content.learning_units.find((item) => item.id === 'LU-connect-ghl-api');
  expect(unit?.body_mdx).toContain('Bloomdeck does not connect to your HighLevel account');
  expect(JSON.stringify(content)).not.toContain('Bloomlab');
});
