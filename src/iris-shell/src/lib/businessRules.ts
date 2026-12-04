import bundledBusiness from '../../../../docs/decided-business-rules.md?raw';
import bundledUi from '../../../../docs/decided-UI-rules.md?raw';

/** A paragraph of docs/decided-business-rules.md and the bullets under it, as markdown. */
export interface RuleBlock {
  text: string;
  bullets: string[];
}

/** A ## section; the text before the first one is the intro. */
export interface RuleSection {
  title: string;
  blocks: RuleBlock[];
}

const RULE = /^\*\*[A-Z]+-\d+\./;

/** Turns a rules file into sections of paragraphs and their bullets. */
export function parseRules(markdown: string, introTitle: string): RuleSection[] {
  const sections: RuleSection[] = [{ title: introTitle, blocks: [] }];
  for (const raw of markdown.split('\n')) {
    const line = raw.trimEnd();
    if (line.startsWith('# ')) continue;
    if (line.startsWith('## ')) {
      sections.push({ title: line.slice(3).trim(), blocks: [] });
      continue;
    }
    const blocks = sections[sections.length - 1].blocks;
    if (line.startsWith('- ')) {
      if (blocks.length === 0) blocks.push({ text: '', bullets: [] });
      blocks[blocks.length - 1].bullets.push(line.slice(2));
    } else if (line.trim()) {
      blocks.push({ text: line, bullets: [] });
    }
  }
  return sections.filter((s) => s.blocks.length > 0);
}

/** The two rules files the Business rules page shows, each as its own part. */
export interface RulesPart {
  title: string;
  file: string;
  sections: RuleSection[];
}

export const RULE_PARTS: RulesPart[] = [
  { title: 'Business rules', file: 'docs/decided-business-rules.md', sections: parseRules(bundledBusiness, 'About the business rules') },
  { title: 'UI rules', file: 'docs/decided-UI-rules.md', sections: parseRules(bundledUi, 'About the UI rules') },
];

/** How many rules (blocks that start with an ID such as **ENT-1.**) the sections hold. */
export function countRules(parts: RulesPart[] = RULE_PARTS): number {
  return parts.reduce((total, part) => total + part.sections.reduce((n, s) => n + s.blocks.filter((b) => RULE.test(b.text)).length, 0), 0);
}
