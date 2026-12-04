import { BrandLogo } from '../../components/BrandLogo/BrandLogo.js';
import { Button } from '../../components/Button/Button.js';
import { RULE_PARTS, type RuleBlock } from '../../lib/businessRules.js';
import { DEFAULT_REVIEW_PERSONA } from '../../lib/reviewNotes.js';
import { navigate } from '../../lib/router.js';
import { useFixedTheme } from '../../lib/useTheme.js';
import { Inline } from '../ReviewTasksPage/ReviewTasksPage.js';
import page from '../ReviewTasksPage/ReviewTasksPage.module.css';
import styles from './BusinessRulesPage.module.css';

/** Only the links line of a rule, without its "Example:" label: the files keep the source, where it is built and the detail. */
const examples = (block: RuleBlock) =>
  block.bullets.filter((b) => b.startsWith('Example:')).map((b) => b.slice('Example:'.length).trim());

/**
 * BusinessRulesPage — docs/decided-business-rules.md and docs/decided-UI-rules.md as a page, each its own part:
 * each rule's statement and its "Example:" links to the prototype pages that show it.
 */
export function BusinessRulesPage() {
  useFixedTheme('dark');
  return (
    <div className={page.page}>
      <div className={page.topStart}>
        <Button variant="secondary" iconLead="ArrowLeft" onClick={() => navigate('#/components-to-review')}>
          Back
        </Button>
      </div>
      <main className={page.content}>
        <header className={page.intro}>
          <span className={page.product}>
            <BrandLogo size="32px" />
            Active Roles
          </span>
          <h1 className={page.title}>Business rules</h1>
          <p className={page.subtitle}>The business rules and UI rules decided for this prototype.</p>
        </header>

        {RULE_PARTS.map((part) => (
          <div key={part.title} className={styles.part}>
            <header className={styles.partHeader}>
              <h2 className={styles.partTitle}>{part.title}</h2>
              <p className={styles.partFile}>From {part.file}.</p>
            </header>
            {part.sections.filter((section) => !section.title.startsWith('About')).map((section) => (
              <section key={section.title} className={page.flow} aria-label={`${part.title}: ${section.title}`}>
                <h3 className={page.flowTitle}>{section.title}</h3>
                {section.blocks.map((block, i) => (
                  <div key={i} className={styles.rule}>
                    {block.text && (
                      <p className={styles.text}>
                        <Inline markdown={block.text} persona={DEFAULT_REVIEW_PERSONA} />
                      </p>
                    )}
                    {examples(block).map((example, j) => (
                      <p key={j} className={styles.example}>
                        <Inline markdown={example} persona={DEFAULT_REVIEW_PERSONA} />
                      </p>
                    ))}
                  </div>
                ))}
              </section>
            ))}
          </div>
        ))}
      </main>
    </div>
  );
}
