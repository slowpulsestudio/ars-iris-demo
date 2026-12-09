import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '@iris/components/Badge/Badge.js';
import { Accordion, type AccordionItem } from './Accordion.js';

const answer = 'You can return any item within 30 days of delivery. Opened items may be subject to a 10% restocking fee.';
const items: AccordionItem[] = [
  { id: 'history', title: 'Can I access my account history?', content: answer },
  { id: 'email', title: 'How do I update my email address?', content: answer, badge: <Badge>v0.1.0</Badge> },
  { id: 'integrations', title: 'What integrations do you support?', content: answer },
  { id: 'subscription', title: 'How do I cancel my subscription?', content: answer, defaultExpanded: true },
  { id: 'payments', title: 'What payment methods do you accept?', content: answer },
];

const meta = {
  title: 'Iris new/Accordion',
  component: Accordion,
  parameters: {
    docs: {
      description: { component: 'Figma: Iris UI Kit · Accordion · 9599:1298. Multiple sections can be open at once.' },
    },
  },
  args: { items },
  decorators: [(Story) => <div style={{ width: 360, maxWidth: '100%' }}><Story /></div>],
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const StatusBadges: Story = {
  args: {
    items: items.map((item) => ({
      ...item,
      defaultExpanded: item.id === 'history',
      badge: item.id === 'email' ? <Badge tone="success">New</Badge> :
        item.id === 'payments' ? <Badge tone="warning">Legacy</Badge> : undefined,
    })),
  },
};

export const AdditionalIcon: Story = {
  args: { items: [{ id: 'example', title: 'Title of accordion', content: answer, icon: 'DiamondsFour' }] },
};
