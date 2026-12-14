import type { ReactNode } from 'react';
import { cx } from '../lib/cx';
import { TabBar } from './TabBar';

export function Shell({ children, tab = false, className }: { children: ReactNode; tab?: boolean; className?: string }) {
  return (
    <div className={cx('screen', tab && 'has-tab', className)}>
      {children}
      {tab ? <TabBar /> : null}
    </div>
  );
}
