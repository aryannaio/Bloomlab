import { IconBook, IconAlert, IconBolt, IconCheck, IconSearch } from '@bloomlab/design-system';
import type { ElementType, ReactNode } from 'react';

import { Explain } from '../content/Explain';
import styles from './prose.module.css';
import { slugify, textOf } from './slug';

interface HeadingProps {
  children?: ReactNode;
}

const heading =
  (Tag: 'h2' | 'h3' | 'h4') =>
  ({ children }: HeadingProps) => {
    const text = textOf(children);
    const Icon = /test|check|audit|measure|find/i.test(text)
      ? IconSearch
      : /warn|risk|avoid/i.test(text)
        ? IconAlert
        : /build|action|step|workflow/i.test(text)
          ? IconBolt
          : /finish|decide|result/i.test(text)
            ? IconCheck
            : IconBook;
    return (
      <Tag id={slugify(text)} className={styles[Tag]}>
        {Tag === 'h2' && <Icon size={23} />}
        {children}
      </Tag>
    );
  };

const sentences =
  typeof Intl.Segmenter === 'function' && new Intl.Segmenter('en', { granularity: 'sentence' });
const LONG_PARAGRAPH = 360;
const CHUNK_TARGET = 260;
function cleanLine(children: ReactNode): ReactNode {
  if (Array.isArray(children)) return children.map(cleanLine);
  return typeof children === 'string'
    ? children
        .replace(/ — ([^—]+?) — /g, ' ($1) ')
        .replace(/^ — /, ' · ')
        .replaceAll(' — ', ', ')
    : children;
}
function paragraph({ children: original }: HeadingProps) {
  const children = cleanLine(original);
  if (/^(warning|rule|note|caution|important|never\b|do not\b)/i.test(textOf(children)))
    return (
      <p className={styles.warning}>
        <IconAlert size={18} /> <Explain>{children}</Explain>
      </p>
    );
  if (!sentences || typeof children !== 'string' || children.length < LONG_PARAGRAPH)
    return (
      <p className={styles.p}>
        <Explain>{children}</Explain>
      </p>
    );
  const chunks: string[] = [];
  for (const { segment } of sentences.segment(children)) {
    const previous = chunks.at(-1);
    if (previous && previous.length + segment.length <= CHUNK_TARGET)
      chunks[chunks.length - 1] += segment;
    else chunks.push(segment);
  }
  return (
    <p className={styles.p}>
      {chunks.map((chunk, i) => (
        <span key={i} className={styles.chunk}>
          <Explain>{chunk}</Explain>
        </span>
      ))}
    </p>
  );
}

const H2 = heading('h2');
const H3 = heading('h3');
const H4 = heading('h4');

/**
 * The reading surface (spec §76, DES-020): body prose sits directly in the flow — no card per
 * paragraph — with an editorial measure, Inter for reading, Bricolage Grotesque for section
 * titles, IBM Plex Mono for inline technical terms.
 */
export const PROSE_COMPONENTS: Record<string, ElementType> = {
  h1: H2,
  h2: H2,
  h3: H3,
  h4: H4,
  p: paragraph,
  ul: (props: { children?: ReactNode }) => <ul className={styles.ul} {...props} />,
  ol: (props: { children?: ReactNode }) => <ol className={styles.ol} {...props} />,
  li: ({ children }: HeadingProps) => (
    <li className={styles.li}>
      <Explain>{cleanLine(children)}</Explain>
    </li>
  ),
  strong: (props: { children?: ReactNode }) => <strong className={styles.strong} {...props} />,
  em: (props: { children?: ReactNode }) => <em {...props} />,
  code: (props: { children?: ReactNode }) => <code className={styles.code} {...props} />,
  pre: (props: { children?: ReactNode }) => <pre className={styles.pre} {...props} />,
  a: (props: { href?: string; children?: ReactNode }) => {
    const external = props.href?.startsWith('http');
    return (
      <a
        className={styles.a}
        {...props}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      />
    );
  },
  blockquote: (props: { children?: ReactNode }) => (
    <blockquote className={styles.blockquote} {...props} />
  ),
  hr: () => <hr className={styles.hr} />,
  table: (props: { children?: ReactNode }) => (
    <div className={styles.tableWrap}>
      <table className={styles.table} {...props} />
    </div>
  ),
  th: (props: { children?: ReactNode }) => <th className={styles.th} scope="col" {...props} />,
  td: (props: { children?: ReactNode }) => <td className={styles.td} {...props} />,
};
