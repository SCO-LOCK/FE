import type { ComponentPropsWithoutRef } from 'react';
import StepperItem from './StepperItem';

interface StepperProps extends ComponentPropsWithoutRef<'div'> {
  steps: string[];
  currentStep: number;
  direction?: 'vertical' | 'horizontal';
}

export default function Stepper({
  steps,
  currentStep,
  direction = 'vertical',
  className = '',
  ...rest
}: StepperProps) {
  const isVertical = direction === 'vertical';

  return (
    <div
      className={`flex ${isVertical ? 'flex-col gap-[var(--gap-xsmall)]' : 'flex-row gap-[var(--gap-small)]'} ${className}`}
      {...rest}
    >
      {steps.map((label, index) => (
        <StepperItem
          key={label}
          step={index + 1}
          label={label}
          isSelected={index + 1 === currentStep}
          className={isVertical ? 'w-full' : ''}
        />
      ))}
    </div>
  );
}