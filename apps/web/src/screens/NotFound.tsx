import { Link } from 'react-router';

import { Stack, PageHeader } from '@bloomlab/design-system';

import styles from './NotFound.module.css';

export function NotFound() {
  return (
    <Stack as="section" gap={3} className={styles.screen} aria-labelledby="not-found-title">
      <PageHeader id="not-found-title">Nothing at this address.</PageHeader>
      <p className={styles.body}>
        <Link to="/">Back to Bloomdeck</Link>
      </p>
    </Stack>
  );
}
