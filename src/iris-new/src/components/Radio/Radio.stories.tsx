import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio, type RadioProps } from '@iris/components/Radio/Radio.js';

function RadioDemo(args: RadioProps) {
  const [value, setValue] = useState(args.value);
  return <Radio {...args} value={value} onChange={setValue} />;
}

const meta = {
  title: 'Iris new/Radio buttons',
  component: Radio,
  parameters: {
    docs: {
      description: { component: 'Figma: Iris UI Kit · Radio buttons · 136:726' },
    },
  },
  args: {
    label: 'Radio buttons',
    options: ['First option', 'Second option'],
    value: 'First option',
    onChange: () => {},
  },
  render: (args) => <RadioDemo key={args.value} {...args} />,
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Small: Story = {};
export const Medium: Story = { args: { size: 'medium' } };

export const Focused: Story = {
  parameters: { pseudo: { focusVisible: true } },
};

export const Disabled: Story = {
  args: {
    options: [
      { value: 'First option', label: 'Checked, disabled', disabled: true },
      { value: 'Second option', label: 'Unchecked, disabled', disabled: true },
    ],
  },
};

export const SupportingText: Story = {
  args: {
    options: [
      { value: 'First option', label: 'First option', supportingText: 'A brief explanation of this option.' },
      { value: 'Second option', label: 'Second option', supportingText: 'A brief explanation of this option.' },
    ],
  },
};

export const WithoutVisibleLabels: Story = {
  args: { options: [{ value: 'First option' }, { value: 'Second option' }] },
};
